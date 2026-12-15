/**
 * Unit tests for the business rules. The services receive their repository, so here they get
 * an in-memory fake instead of Sequelize: no database, no HTTP, only the rules.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CoffeeRepository } from '../src/modules/playground/coffee.repository.js';
import type { CoffeeDTO, CoffeeInput } from '../src/modules/playground/coffee.schema.js';
import { createCoffeeService } from '../src/modules/playground/coffee.service.js';
import type { ProgramRepository } from '../src/modules/programs/program.repository.js';
import type { ProgramDTO, ProgramInput } from '../src/modules/programs/program.schema.js';
import { createProgramService } from '../src/modules/programs/program.service.js';
import { HttpError } from '../src/utils/HttpError.js';

const program = (number: string): ProgramInput => ({
  number,
  title: `Program ${number}.`,
  iconUrl: 'https://example.com/icon.png',
  items: ['First item'],
  linkUrl: null,
});

/** ProgramRepository kept in an array. */
function fakeProgramRepository(): ProgramRepository {
  let rows: ProgramDTO[] = [];
  let nextId = 1;
  const now = new Date();
  return {
    async findAll({ page, limit }) {
      return { rows: rows.slice((page - 1) * limit, page * limit), count: rows.length };
    },
    async findById(id) {
      return rows.find((r) => r.id === id) ?? null;
    },
    async findByNumber(number) {
      return rows.find((r) => r.number === number) ?? null;
    },
    async create(input) {
      const row = { ...input, id: nextId++, createdAt: now, updatedAt: now } as ProgramDTO;
      rows.push(row);
      return row;
    },
    async update(id, changes) {
      const row = rows.find((r) => r.id === id);
      if (!row) return null;
      Object.assign(row, changes);
      return row;
    },
    async delete(id) {
      const before = rows.length;
      rows = rows.filter((r) => r.id !== id);
      return rows.length < before;
    },
  };
}

/** Asserts that a promise rejects with an HttpError of the given status. */
async function rejectsWith(promise: Promise<unknown>, status: number) {
  await assert.rejects(promise, (err: unknown) => err instanceof HttpError && err.status === status);
}

describe('program service (unit, fake repository)', () => {
  it('creates programs and paginates the list', async () => {
    const service = createProgramService(fakeProgramRepository());
    await service.create(program('01'));
    await service.create(program('02'));
    await service.create(program('03'));
    const page = await service.list({ page: 2, limit: 2 });
    assert.equal(page.data.length, 1);
    assert.deepEqual(page.meta, { page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('rejects a duplicate number with 409', async () => {
    const service = createProgramService(fakeProgramRepository());
    await service.create(program('01'));
    await rejectsWith(service.create(program('01')), 409);
  });

  it('lets a program keep its own number when it is replaced', async () => {
    const service = createProgramService(fakeProgramRepository());
    const created = await service.create(program('01'));
    const replaced = await service.replace(created.id, { ...program('01'), title: 'Renamed.' });
    assert.equal(replaced.title, 'Renamed.');
  });

  it('rejects patching to a number another program uses', async () => {
    const service = createProgramService(fakeProgramRepository());
    await service.create(program('01'));
    const second = await service.create(program('02'));
    await rejectsWith(service.patch(second.id, { number: '01' }), 409);
  });

  it('answers 404 for a program that does not exist', async () => {
    const service = createProgramService(fakeProgramRepository());
    await rejectsWith(service.get(99), 404);
    await rejectsWith(service.patch(99, { title: 'Nothing.' }), 404);
    await rejectsWith(service.remove(99), 404);
  });
});

describe('playground service (unit, fake repository)', () => {
  function fakeCoffeeRepository(): CoffeeRepository {
    const rows: CoffeeDTO[] = [];
    return {
      findAll: async () => rows,
      count: async () => rows.length,
      findById: async (id) => rows.find((r) => r.id === id) ?? null,
      create: async (input: CoffeeInput) => {
        const row = { ...input, id: rows.length + 1 } as CoffeeDTO;
        rows.push(row);
        return row;
      },
      update: async () => null,
      delete: async () => false,
      reset: async () => rows,
    };
  }

  const coffee: CoffeeInput = { name: 'Test Coffee', origin: 'Huila', roast: 'medium', price: 40000 };

  it('refuses new rows once the table is full', async () => {
    const service = createCoffeeService(fakeCoffeeRepository(), 2);
    await service.create(coffee);
    await service.create(coffee);
    await rejectsWith(service.create(coffee), 409);
  });

  it('answers 404 when replacing or deleting a missing coffee', async () => {
    const service = createCoffeeService(fakeCoffeeRepository());
    await rejectsWith(service.replace(7, coffee), 404);
    await rejectsWith(service.remove(7), 404);
  });
});
