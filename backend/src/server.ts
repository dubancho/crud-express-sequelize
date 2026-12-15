import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './db/index.js';
import { seedIfEmpty } from './db/seed.js';

await connectDatabase(); // ORM creates the tables from the models if they are missing
const seeded = await seedIfEmpty();
if (seeded) console.log(`Seeded ${seeded} programs`);

createApp().listen(env.PORT, () => {
  console.log(`Prisma API listening on http://localhost:${env.PORT}/api`);
});
