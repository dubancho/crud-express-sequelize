import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize';
import { sequelize } from '../../db/database.js';
import { DISCIPLINES, INQUIRY_STATUSES, type InquiryStatus } from './inquiry.schema.js';

/** A "Join the lab" submission. Table: `inquiries`. */
export class Inquiry extends Model<InferAttributes<Inquiry>, InferCreationAttributes<Inquiry>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare email: string;
  declare discipline: (typeof DISCIPLINES)[number];
  declare message: string;
  declare status: CreationOptional<InquiryStatus>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Inquiry.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(80), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false, validate: { isEmail: true } },
    discipline: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [[...DISCIPLINES]] } },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'new',
      validate: { isIn: [[...INQUIRY_STATUSES]] },
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'inquiries',
    modelName: 'Inquiry',
    indexes: [{ fields: ['status'] }],
  },
);
