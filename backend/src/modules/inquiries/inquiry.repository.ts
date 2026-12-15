import { Inquiry } from './inquiry.model.js';
import type { InquiryDTO, InquiryInput, InquiryStatus, InquiryUpdate } from './inquiry.schema.js';

const toDTO = (row: Inquiry): InquiryDTO => row.get({ plain: true });

/** Data access for inquiries through the ORM model. */
export const inquiryRepository = {
  async findAll(limit: number, offset: number, status?: InquiryStatus) {
    const { rows, count } = await Inquiry.findAndCountAll({
      where: status ? { status } : {},
      order: [['id', 'DESC']],
      limit,
      offset,
    });
    return { rows: rows.map(toDTO), count };
  },

  async findById(id: number): Promise<InquiryDTO | null> {
    const row = await Inquiry.findByPk(id);
    return row && toDTO(row);
  },

  async create(input: InquiryInput): Promise<InquiryDTO> {
    return toDTO(await Inquiry.create(input));
  },

  async update(id: number, changes: Partial<InquiryUpdate>): Promise<InquiryDTO | null> {
    const row = await Inquiry.findByPk(id);
    if (!row) return null;
    return toDTO(await row.update(changes));
  },

  async delete(id: number): Promise<boolean> {
    return (await Inquiry.destroy({ where: { id } })) > 0;
  },
};
