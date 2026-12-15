import { offsetOf, type Pagination } from '../../utils/pagination.js';
import { Program } from './program.model.js';
import type { ProgramDTO, ProgramInput } from './program.schema.js';

/** What the service needs from storage. The service depends on this contract, not on Sequelize. */
export interface ProgramRepository {
  findAll(pagination: Pagination): Promise<{ rows: ProgramDTO[]; count: number }>;
  findById(id: number): Promise<ProgramDTO | null>;
  findByNumber(number: string): Promise<ProgramDTO | null>;
  create(input: ProgramInput): Promise<ProgramDTO>;
  update(id: number, changes: Partial<ProgramInput>): Promise<ProgramDTO | null>;
  delete(id: number): Promise<boolean>;
}

const toDTO = (row: Program): ProgramDTO => row.get({ plain: true });

/** ProgramRepository backed by the Sequelize model, which builds and parameterizes every query. */
export const sequelizeProgramRepository: ProgramRepository = {
  async findAll(pagination) {
    const { rows, count } = await Program.findAndCountAll({
      order: [['number', 'ASC']],
      limit: pagination.limit,
      offset: offsetOf(pagination),
    });
    return { rows: rows.map(toDTO), count };
  },

  async findById(id) {
    const row = await Program.findByPk(id);
    return row && toDTO(row);
  },

  async findByNumber(number) {
    const row = await Program.findOne({ where: { number } });
    return row && toDTO(row);
  },

  async create(input) {
    return toDTO(await Program.create(input));
  },

  async update(id, changes) {
    const row = await Program.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(changes));
  },

  async delete(id) {
    return (await Program.destroy({ where: { id } })) > 0;
  },
};
