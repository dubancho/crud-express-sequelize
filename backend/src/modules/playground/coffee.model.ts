import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../../db/database.js';
import { ROASTS, type Roast } from './coffee.schema.js';

/** Mock data for the public live demo. Table: `mock_coffees`. */
export class MockCoffee extends Model<InferAttributes<MockCoffee>, InferCreationAttributes<MockCoffee>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare origin: string;
  declare roast: Roast;
  declare price: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

MockCoffee.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(60), allowNull: false },
    origin: { type: DataTypes.STRING(60), allowNull: false },
    roast: { type: DataTypes.STRING(10), allowNull: false, validate: { isIn: [[...ROASTS]] } },
    price: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1000, max: 1_000_000 } },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'mock_coffees', modelName: 'MockCoffee' },
);
