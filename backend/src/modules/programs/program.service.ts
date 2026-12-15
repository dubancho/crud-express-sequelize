import { HttpError } from '../../utils/HttpError.js';
import { paginate, type Pagination } from '../../utils/pagination.js';
import type { ProgramRepository } from './program.repository.js';
import type { ProgramInput, ProgramPatch } from './program.schema.js';

/** Business rules for programs. The repository is injected, so any storage (or a test fake) fits. */
export function createProgramService(repository: ProgramRepository) {
  async function get(id: number) {
    const program = await repository.findById(id);
    if (!program) throw HttpError.notFound(`Program ${id} not found`);
    return program;
  }

  /** Program numbers are unique: rejects a number another program already uses. */
  async function assertNumberFree(number: string, exceptId?: number) {
    const clash = await repository.findByNumber(number);
    if (clash && clash.id !== exceptId) {
      throw HttpError.conflict(`A program with number ${number} already exists`);
    }
  }

  async function update(id: number, changes: ProgramPatch) {
    await get(id);
    if (changes.number) await assertNumberFree(changes.number, id);
    return (await repository.update(id, changes))!;
  }

  return {
    async list(pagination: Pagination) {
      const { rows, count } = await repository.findAll(pagination);
      return paginate(rows, count, pagination);
    },

    get,

    async create(input: ProgramInput) {
      await assertNumberFree(input.number);
      return repository.create(input);
    },

    replace: (id: number, input: ProgramInput) => update(id, input),
    patch: (id: number, changes: ProgramPatch) => update(id, changes),

    async remove(id: number) {
      if (!(await repository.delete(id))) throw HttpError.notFound(`Program ${id} not found`);
    },
  };
}

export type ProgramService = ReturnType<typeof createProgramService>;
