import { sequelize } from './database.js';
// Importing the models registers them on the connection before sync()
import { Inquiry } from '../modules/inquiries/inquiry.model.js';
import { MockCoffee } from '../modules/playground/coffee.model.js';
import { Program } from '../modules/programs/program.model.js';

export { Inquiry, MockCoffee, Program, sequelize };

/**
 * Opens the connection and lets the ORM create any missing tables and indexes
 * from the model definitions (CREATE TABLE IF NOT EXISTS ...).
 */
export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync();
}
