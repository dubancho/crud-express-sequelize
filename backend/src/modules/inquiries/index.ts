import type { RequestHandler } from 'express';
import { createInquiryController } from './inquiry.controller.js';
import { type InquiryRepository, sequelizeInquiryRepository } from './inquiry.repository.js';
import { createInquiryRoutes } from './inquiry.routes.js';
import { createInquiryService } from './inquiry.service.js';

interface InquiriesModuleDeps {
  requireAuth: RequestHandler;
  repository?: InquiryRepository;
}

/** Wires the inquiries module: repository → service → controller → router. */
export function createInquiriesModule({ requireAuth, repository = sequelizeInquiryRepository }: InquiriesModuleDeps) {
  const service = createInquiryService(repository);
  return { router: createInquiryRoutes(createInquiryController(service), requireAuth), service };
}
