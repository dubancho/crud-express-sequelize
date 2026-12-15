import { mockCoffees } from './coffee.mockData.js';
import { MockCoffee } from './coffee.model.js';
import type { CoffeeDTO, CoffeeInput } from './coffee.schema.js';

/** What the service needs from storage. The service depends on this contract, not on Sequelize. */
export interface CoffeeRepository {
  findAll(): Promise<CoffeeDTO[]>;
  count(): Promise<number>;
  findById(id: number): Promise<CoffeeDTO | null>;
  create(input: CoffeeInput): Promise<CoffeeDTO>;
  update(id: number, input: CoffeeInput): Promise<CoffeeDTO | null>;
  delete(id: number): Promise<boolean>;
  /** Replaces every row with the original mock data. */
  reset(): Promise<CoffeeDTO[]>;
}

const toDTO = (row: MockCoffee): CoffeeDTO => row.get({ plain: true });

/** CoffeeRepository backed by the Sequelize model. */
export const sequelizeCoffeeRepository: CoffeeRepository = {
  async findAll() {
    return (await MockCoffee.findAll({ order: [['id', 'ASC']] })).map(toDTO);
  },

  count: () => MockCoffee.count(),

  async findById(id) {
    const row = await MockCoffee.findByPk(id);
    return row && toDTO(row);
  },

  async create(input) {
    return toDTO(await MockCoffee.create(input));
  },

  async update(id, input) {
    const row = await MockCoffee.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(input));
  },

  async delete(id) {
    return (await MockCoffee.destroy({ where: { id } })) > 0;
  },

  /** Deletes every row and inserts the mock data again, in one transaction. */
  async reset() {
    await MockCoffee.sequelize!.transaction(async (transaction) => {
      await MockCoffee.destroy({ where: {}, transaction });
      await MockCoffee.bulkCreate(mockCoffees, { transaction });
    });
    return sequelizeCoffeeRepository.findAll();
  },
};
