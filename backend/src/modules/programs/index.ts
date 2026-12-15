import type { RequestHandler } from 'express';
import { createProgramController } from './program.controller.js';
import { type ProgramRepository, sequelizeProgramRepository } from './program.repository.js';
import { createProgramRoutes } from './program.routes.js';
import { createProgramService } from './program.service.js';

interface ProgramsModuleDeps {
  requireAuth: RequestHandler;
  repository?: ProgramRepository;
}

/** Wires the programs module: repository → service → controller → router. */
export function createProgramsModule({ requireAuth, repository = sequelizeProgramRepository }: ProgramsModuleDeps) {
  const service = createProgramService(repository);
  return { router: createProgramRoutes(createProgramController(service), requireAuth), service };
}
