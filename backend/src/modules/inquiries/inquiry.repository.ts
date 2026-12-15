import { offsetOf, type Pagination } from '../../utils/pagination.js';
import { Inquiry } from './inquiry.model.js';
import type { InquiryDTO, InquiryInput, InquiryPatch, InquiryStatus } from './inquiry.schema.js';

/** What the service needs from storage. The service depends on this contract, not on Sequelize. */
export interface InquiryRepository {
  findAll(pagination: Pagination, status?: InquiryStatus): Promise<{ rows: InquiryDTO[]; count: number }>;
  findById(id: number): Promise<InquiryDTO | null>;
  create(input: InquiryInput): Promise<InquiryDTO>;
  update(id: number, changes: InquiryPatch): Promise<InquiryDTO | null>;
  delete(id: number): Promise<boolean>;
}

const toDTO = (row: Inquiry): InquiryDTO => row.get({ plain: true });

/** InquiryRepository backed by the Sequelize model. */
export const sequelizeInquiryRepository: InquiryRepository = {
  async findAll(pagination, status) {
    const { rows, count } = await Inquiry.findAndCountAll({
      where: status ? { status } : {},
      order: [['id', 'DESC']],
      limit: pagination.limit,
      offset: offsetOf(pagination),
    });
    return { rows: rows.map(toDTO), count };
  },

  async findById(id) {
    const row = await Inquiry.findByPk(id);
    return row && toDTO(row);
  },

  async create(input) {
    return toDTO(await Inquiry.create(input));
  },

  async update(id, changes) {
    const row = await Inquiry.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(changes));
  },

  async delete(id) {
    return (await Inquiry.destroy({ where: { id } })) > 0;
  },
};
