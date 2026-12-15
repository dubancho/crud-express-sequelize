import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../../db/database.js';

/** A feature card shown in the Features section. Table: `programs`. */
export class Program extends Model<InferAttributes<Program>, InferCreationAttributes<Program>> {
  declare id: CreationOptional<number>;
  declare number: string;
  declare title: string;
  declare iconUrl: string;
  declare items: string[];
  declare linkUrl: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Program.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    number: { type: DataTypes.STRING(2), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(80), allowNull: false },
    iconUrl: { type: DataTypes.STRING(500), allowNull: false },
    items: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    linkUrl: { type: DataTypes.STRING(500), allowNull: true, defaultValue: null },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'programs', modelName: 'Program' },
);
