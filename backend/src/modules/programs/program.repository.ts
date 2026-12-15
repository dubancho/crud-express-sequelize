import { Program } from './program.model.js';
import type { ProgramDTO, ProgramInput } from './program.schema.js';

const toDTO = (row: Program): ProgramDTO => row.get({ plain: true });

/**
 * Data access for programs through the ORM model.
 * Sequelize builds and parameterizes every query.
 */
export const programRepository = {
  async findAll(limit: number, offset: number): Promise<{ rows: ProgramDTO[]; count: number }> {
    const { rows, count } = await Program.findAndCountAll({ order: [['number', 'ASC']], limit, offset });
    return { rows: rows.map(toDTO), count };
  },

  count(): Promise<number> {
    return Program.count();
  },

  async findById(id: number): Promise<ProgramDTO | null> {
    const row = await Program.findByPk(id);
    return row && toDTO(row);
  },

  async findByNumber(number: string): Promise<ProgramDTO | null> {
    const row = await Program.findOne({ where: { number } });
    return row && toDTO(row);
  },

  async create(input: ProgramInput): Promise<ProgramDTO> {
    return toDTO(await Program.create(input));
  },

  async update(id: number, changes: Partial<ProgramInput>): Promise<ProgramDTO | null> {
    const row = await Program.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(changes));
  },

  async delete(id: number): Promise<boolean> {
    return (await Program.destroy({ where: { id } })) > 0;
  },
};
