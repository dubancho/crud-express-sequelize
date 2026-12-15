import { MockCoffee } from './coffee.model.js';
import { mockCoffees } from './coffee.mockData.js';
import type { CoffeeDTO, CoffeeInput } from './coffee.schema.js';

const toDTO = (row: MockCoffee): CoffeeDTO => row.get({ plain: true });

/** Data access for the playground through the ORM model. */
export const coffeeRepository = {
  async findAll(): Promise<CoffeeDTO[]> {
    return (await MockCoffee.findAll({ order: [['id', 'ASC']] })).map(toDTO);
  },

  count() {
    return MockCoffee.count();
  },

  async findById(id: number): Promise<CoffeeDTO | null> {
    const row = await MockCoffee.findByPk(id);
    return row && toDTO(row);
  },

  async create(input: CoffeeInput): Promise<CoffeeDTO> {
    return toDTO(await MockCoffee.create(input));
  },

  async update(id: number, input: CoffeeInput): Promise<CoffeeDTO | null> {
    const row = await MockCoffee.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(input));
  },

  async delete(id: number): Promise<boolean> {
    return (await MockCoffee.destroy({ where: { id } })) > 0;
  },

  /** Deletes every row and inserts the mock data again, in one transaction. */
  async reset(): Promise<CoffeeDTO[]> {
    await MockCoffee.sequelize!.transaction(async (transaction) => {
      await MockCoffee.destroy({ where: {}, transaction });
      await MockCoffee.bulkCreate(mockCoffees, { transaction });
    });
    return this.findAll();
  },
};
