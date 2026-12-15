import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import request from 'supertest';
import { app, credentials } from './setup.js';
import { sequelize } from '../src/db/index.js';
import { env } from '../src/config/env.js';

let token = '';
const auth = () => ({ Authorization: `Bearer ${token}` });

const newProgram = {
  number: '04',
  title: 'Color Lab.',
  iconUrl: 'https://example.com/icon.png',
  items: ['Shared LUT library', 'Calibrated review rooms'],
};

before(async () => {
  const res = await request(app).post('/api/auth/login').send(credentials).expect(200);
  token = res.body.data.token;
});

describe('auth', () => {
  it('rejects wrong credentials', async () => {
    await request(app).post('/api/auth/login').send({ ...credentials, password: 'nope' }).expect(401);
  });
  it('rejects a tampered token', async () => {
    await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}x`).expect(401);
  });
  it('returns the current user', async () => {
    const res = await request(app).get('/api/auth/me').set(auth()).expect(200);
    assert.equal(res.body.data.role, 'admin');
  });
});

describe('programs CRUD', () => {
  let id = 0;

  it('lists seeded programs publicly', async () => {
    const res = await request(app).get('/api/programs').expect(200);
    assert.equal(res.body.data.length, 3);
    assert.equal(res.body.meta.total, 3);
    assert.deepEqual(res.body.data.map((p: { number: string }) => p.number), ['01', '02', '03']);
  });

  it('refuses to create without a token', async () => {
    await request(app).post('/api/programs').send(newProgram).expect(401);
  });

  it('validates the body', async () => {
    const res = await request(app).post('/api/programs').set(auth()).send({ number: 'x' }).expect(400);
    assert.equal(res.body.error.message, 'Validation failed');
    assert.ok(res.body.error.details.some((d: { field: string }) => d.field === 'number'));
  });

  it('creates', async () => {
    const res = await request(app).post('/api/programs').set(auth()).send(newProgram).expect(201);
    id = res.body.data.id;
    assert.equal(res.headers.location, `/api/programs/${id}`);
    assert.equal(res.body.data.linkUrl, null);
  });

  it('rejects a duplicate number with 409', async () => {
    await request(app).post('/api/programs').set(auth()).send(newProgram).expect(409);
  });

  it('reads one', async () => {
    const res = await request(app).get(`/api/programs/${id}`).expect(200);
    assert.equal(res.body.data.title, 'Color Lab.');
  });

  it('replaces with PUT', async () => {
    const res = await request(app)
      .put(`/api/programs/${id}`)
      .set(auth())
      .send({ ...newProgram, title: 'Color Studio.' })
      .expect(200);
    assert.equal(res.body.data.title, 'Color Studio.');
  });

  it('updates partially with PATCH', async () => {
    const res = await request(app).patch(`/api/programs/${id}`).set(auth()).send({ items: ['Only one'] }).expect(200);
    assert.deepEqual(res.body.data.items, ['Only one']);
    assert.equal(res.body.data.title, 'Color Studio.');
  });

  it('deletes', async () => {
    await request(app).delete(`/api/programs/${id}`).set(auth()).expect(204);
    await request(app).get(`/api/programs/${id}`).expect(404);
    await request(app).delete(`/api/programs/${id}`).set(auth()).expect(404);
  });

  it('rejects a non-numeric id', async () => {
    await request(app).get('/api/programs/abc').expect(400);
  });
});

describe('inquiries CRUD', () => {
  let id = 0;
  const inquiry = {
    name: 'Ana Restrepo',
    email: 'ANA@Example.com',
    discipline: 'filmmaker',
    message: 'I would love to join the next workshop.',
  };

  it('accepts a public submission', async () => {
    const res = await request(app).post('/api/inquiries').send(inquiry).expect(201);
    id = res.body.data.id;
    assert.equal(res.body.data.status, 'new');
    assert.equal(res.body.data.email, undefined, 'public response must not echo personal data');
  });

  it('rejects an invalid submission', async () => {
    await request(app).post('/api/inquiries').send({ ...inquiry, email: 'not-an-email' }).expect(400);
  });

  it('hides the list from anonymous users', async () => {
    await request(app).get('/api/inquiries').expect(401);
  });

  it('lists and filters for the admin', async () => {
    const res = await request(app).get('/api/inquiries?status=new').set(auth()).expect(200);
    assert.equal(res.body.data[0].email, 'ana@example.com');
    const none = await request(app).get('/api/inquiries?status=accepted').set(auth()).expect(200);
    assert.equal(none.body.meta.total, 0);
  });

  it('changes status with PATCH', async () => {
    const res = await request(app).patch(`/api/inquiries/${id}`).set(auth()).send({ status: 'accepted' }).expect(200);
    assert.equal(res.body.data.status, 'accepted');
  });

  it('rejects an unknown status', async () => {
    await request(app).patch(`/api/inquiries/${id}`).set(auth()).send({ status: 'maybe' }).expect(400);
  });

  it('replaces with PUT and deletes', async () => {
    await request(app)
      .put(`/api/inquiries/${id}`)
      .set(auth())
      .send({ ...inquiry, status: 'reviewed' })
      .expect(200);
    await request(app).delete(`/api/inquiries/${id}`).set(auth()).expect(204);
    await request(app).get(`/api/inquiries/${id}`).set(auth()).expect(404);
  });
});

describe('database (ORM)', () => {
  it('created every table from the models', async () => {
    const tables = (await sequelize.getQueryInterface().showAllTables()).map(String).sort();
    assert.deepEqual(tables, ['inquiries', 'mock_coffees', 'programs']);
  });
  it('created the expected columns', async () => {
    const columns = Object.keys(await sequelize.getQueryInterface().describeTable('programs')).sort();
    assert.deepEqual(columns, ['created_at', 'icon_url', 'id', 'items', 'link_url', 'number', 'title', 'updated_at']);
  });
});

describe('general', () => {
  it('sets security headers', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });
  it('answers unknown routes with JSON 404', async () => {
    const res = await request(app).get('/api/nope').expect(404);
    assert.equal(res.body.error.status, 404);
  });
  it('answers malformed JSON with 400', async () => {
    await request(app).post('/api/inquiries').set('Content-Type', 'application/json').send('{bad').expect(400);
  });
});

describe('playground (public mock data)', () => {
  const coffee = { name: 'Salento Honey', origin: 'Quindío', roast: 'medium', price: 46000 };
  let id = 0;

  it('starts with the mock data', async () => {
    const res = await request(app).get('/api/playground/coffees').expect(200);
    assert.equal(res.body.meta.total, 5);
    assert.equal(res.body.data[0].name, 'Jardín Natural');
  });

  it('creates without a token (POST)', async () => {
    const res = await request(app).post('/api/playground/coffees').send(coffee).expect(201);
    id = res.body.data.id;
    assert.equal(res.headers.location, `/api/playground/coffees/${id}`);
  });

  it('reads one (GET)', async () => {
    const res = await request(app).get(`/api/playground/coffees/${id}`).expect(200);
    assert.equal(res.body.data.origin, 'Quindío');
  });

  it('replaces every field (PUT) and validates the body', async () => {
    const res = await request(app)
      .put(`/api/playground/coffees/${id}`)
      .send({ ...coffee, roast: 'dark', price: 50000 })
      .expect(200);
    assert.equal(res.body.data.roast, 'dark');
    const bad = await request(app).put(`/api/playground/coffees/${id}`).send({ name: 'X' }).expect(400);
    assert.ok(bad.body.error.details.some((d: { field: string }) => d.field === 'price'));
  });

  it('deletes (DELETE), then answers 404', async () => {
    await request(app).delete(`/api/playground/coffees/${id}`).expect(204);
    await request(app).get(`/api/playground/coffees/${id}`).expect(404);
  });

  it('caps the table and restores the mock data on reset', async () => {
    for (let i = 0; i < 25; i++) {
      await request(app).post('/api/playground/coffees').send(coffee).expect(201);
    }
    await request(app).post('/api/playground/coffees').send(coffee).expect(409);
    const res = await request(app).post('/api/playground/coffees/reset').expect(200);
    assert.equal(res.body.meta.total, 5);
    assert.deepEqual(res.body.data.map((c: { id: number }) => c.id), [1, 2, 3, 4, 5]);
    const created = await request(app).post('/api/playground/coffees').send(coffee).expect(201);
    assert.ok(created.body.data.id > 5);
  });

  it('never touches programs', async () => {
    const res = await request(app).get('/api/programs').expect(200);
    assert.ok(res.body.data.length > 0);
  });
});

describe('presentation mode', () => {
  it('is off by default and gives no token', async () => {
    const res = await request(app).post('/api/auth/presentation').expect(200);
    assert.deepEqual(res.body.data, { enabled: false });
  });

  it('hands out a working admin token when enabled', async () => {
    env.PRESENTATION_MODE = true;
    try {
      const res = await request(app).post('/api/auth/presentation').expect(200);
      assert.equal(res.body.data.enabled, true);
      const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.token}`).expect(200);
      assert.equal(me.body.data.role, 'admin');
    } finally {
      env.PRESENTATION_MODE = false;
    }
  });
});

describe('executed SQL header (live demo)', () => {
  const decode = (res: { headers: Record<string, string> }) =>
    JSON.parse(Buffer.from(res.headers['x-executed-sql'], 'base64').toString()) as string[];

  it('reports the INSERT and DELETE that reached SQLite', async () => {
    const created = await request(app)
      .post('/api/playground/coffees')
      .send({ name: 'Trace Test', origin: 'Caldas', roast: 'dark', price: 20000 })
      .expect(201);
    assert.ok(decode(created).some((sql) => sql.startsWith('INSERT INTO `mock_coffees`')));
    const removed = await request(app).delete(`/api/playground/coffees/${created.body.data.id}`).expect(204);
    assert.ok(decode(removed).some((sql) => sql.startsWith('DELETE FROM `mock_coffees`')));
  });

  it('reports no SQL when validation rejects the body', async () => {
    const res = await request(app).post('/api/playground/coffees').send({ name: 'X' }).expect(400);
    assert.deepEqual(decode(res), []);
  });

  it('is not added to other resources', async () => {
    const res = await request(app).get('/api/programs').expect(200);
    assert.equal(res.headers['x-executed-sql'], undefined);
  });
});
