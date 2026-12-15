import { HttpError } from '../../utils/HttpError.js';
import { paginate, type Pagination } from '../../utils/pagination.js';
import type { InquiryRepository } from './inquiry.repository.js';
import type { InquiryInput, InquiryPatch, InquiryStatus, InquiryUpdate } from './inquiry.schema.js';

/** Business rules for inquiries. The repository is injected. */
export function createInquiryService(repository: InquiryRepository) {
  async function update(id: number, changes: InquiryPatch) {
    const updated = await repository.update(id, changes);
    if (!updated) throw HttpError.notFound(`Inquiry ${id} not found`);
    return updated;
  }

  return {
    async list(query: Pagination & { status?: InquiryStatus }) {
      const { rows, count } = await repository.findAll(query, query.status);
      return paginate(rows, count, query);
    },

    async get(id: number) {
      const inquiry = await repository.findById(id);
      if (!inquiry) throw HttpError.notFound(`Inquiry ${id} not found`);
      return inquiry;
    },

    create: (input: InquiryInput) => repository.create(input),
    replace: (id: number, input: InquiryUpdate) => update(id, input),
    patch: (id: number, changes: InquiryPatch) => update(id, changes),

    async remove(id: number) {
      if (!(await repository.delete(id))) throw HttpError.notFound(`Inquiry ${id} not found`);
    },
  };
}

export type InquiryService = ReturnType<typeof createInquiryService>;
