// Test configuration: in-memory database, fixed credentials, no rate limits
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.ADMIN_EMAIL = 'admin@test.dev';
process.env.ADMIN_PASSWORD = 'test-password';

const { createApp } = await import('../src/app.js');
const { connectDatabase } = await import('../src/db/index.js');
const { seedIfEmpty } = await import('../src/db/seed.js');

await connectDatabase();
await seedIfEmpty();

export const app = createApp();
export const credentials = { email: 'admin@test.dev', password: 'test-password' };
