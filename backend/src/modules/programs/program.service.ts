import { HttpError } from '../../utils/HttpError.js';
import { paginate, type Pagination } from '../../utils/pagination.js';
import { programRepository } from './program.repository.js';
import type { ProgramInput, ProgramPatch } from './program.schema.js';

/** Business rules for programs (feature cards). */
export const programService = {
  async list(pagination: Pagination) {
    const offset = (pagination.page - 1) * pagination.limit;
    const { rows, count } = await programRepository.findAll(pagination.limit, offset);
    return paginate(rows, count, pagination);
  },

  async get(id: number) {
    const program = await programRepository.findById(id);
    if (!program) throw HttpError.notFound(`Program ${id} not found`);
    return program;
  },

  async assertNumberFree(number: string, exceptId?: number) {
    const clash = await programRepository.findByNumber(number);
    if (clash && clash.id !== exceptId) {
      throw HttpError.conflict(`A program with number ${number} already exists`);
    }
  },

  async create(input: ProgramInput) {
    await this.assertNumberFree(input.number);
    return programRepository.create(input);
  },

  async replace(id: number, input: ProgramInput) {
    await this.get(id);
    await this.assertNumberFree(input.number, id);
    return (await programRepository.update(id, input))!;
  },

  async patch(id: number, changes: ProgramPatch) {
    await this.get(id);
    if (changes.number) await this.assertNumberFree(changes.number, id);
    return (await programRepository.update(id, changes))!;
  },

  async remove(id: number) {
    if (!(await programRepository.delete(id))) throw HttpError.notFound(`Program ${id} not found`);
  },
};
