import { mockCoffees } from '../modules/playground/coffee.mockData.js';
import { connectDatabase, MockCoffee, Program, sequelize } from './index.js';
import { seedPrograms } from '../modules/programs/program.seedData.js';

/** Inserts the playground mock data when its table is empty. Returns how many were inserted. */
export async function seedPlaygroundIfEmpty(): Promise<number> {
  if ((await MockCoffee.count()) > 0) return 0;
  await MockCoffee.bulkCreate(mockCoffees);
  return mockCoffees.length;
}

/** Inserts the default programs when the table is empty. Returns how many were inserted. */
export async function seedIfEmpty(): Promise<number> {
  await seedPlaygroundIfEmpty();
  if ((await Program.count()) > 0) return 0;
  await Program.bulkCreate(seedPrograms);
  return seedPrograms.length;
}

// Run directly with `npm run seed`
if (import.meta.url === `file://${process.argv[1]}`) {
  await connectDatabase();
  const inserted = await seedIfEmpty();
  console.log(inserted ? `Seeded ${inserted} programs.` : 'Programs table already has data, nothing seeded.');
  await sequelize.close();
}
