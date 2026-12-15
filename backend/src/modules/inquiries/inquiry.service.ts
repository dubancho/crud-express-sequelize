import { HttpError } from '../../utils/HttpError.js';
import { paginate, type Pagination } from '../../utils/pagination.js';
import { inquiryRepository } from './inquiry.repository.js';
import type { InquiryInput, InquiryPatch, InquiryStatus, InquiryUpdate } from './inquiry.schema.js';

export const inquiryService = {
  async list(query: Pagination & { status?: InquiryStatus }) {
    const offset = (query.page - 1) * query.limit;
    const { rows, count } = await inquiryRepository.findAll(query.limit, offset, query.status);
    return paginate(rows, count, query);
  },

  async get(id: number) {
    const inquiry = await inquiryRepository.findById(id);
    if (!inquiry) throw HttpError.notFound(`Inquiry ${id} not found`);
    return inquiry;
  },

  create(input: InquiryInput) {
    return inquiryRepository.create(input);
  },

  async replace(id: number, input: InquiryUpdate) {
    const updated = await inquiryRepository.update(id, input);
    if (!updated) throw HttpError.notFound(`Inquiry ${id} not found`);
    return updated;
  },

  async patch(id: number, changes: InquiryPatch) {
    return this.replace(id, changes as InquiryUpdate);
  },

  async remove(id: number) {
    if (!(await inquiryRepository.delete(id))) throw HttpError.notFound(`Inquiry ${id} not found`);
  },
};
