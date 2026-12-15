/** Small typed client for the Prisma REST API. */
import type { Lang } from './i18n';
import { translateApiMessage } from './i18n/apiMessages';

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export interface Program {
  id: number;
  number: string;
  title: string;
  iconUrl: string;
  items: string[];
  linkUrl: string | null;
}

export type ProgramInput = Omit<Program, 'id'>;

export type Discipline = 'filmmaker' | 'visual artist' | 'storyteller' | 'other';
export type InquiryStatus = 'new' | 'reviewed' | 'accepted' | 'rejected';

export interface InquiryInput {
  name: string;
  email: string;
  discipline: Discipline;
  message: string;
}

export interface Inquiry extends InquiryInput {
  id: number;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  details: ApiErrorDetail[];
  constructor(status: number, message: string, details: ApiErrorDetail[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Language used for the messages of ApiError (the API itself answers in English). */
let apiLanguage: Lang = 'en';
export function setApiLanguage(lang: Lang) {
  apiLanguage = lang;
}
const tr = (message: string) => translateApiMessage(message, apiLanguage);

/** JWT sent as `Authorization: Bearer` on every request once the admin logs in. */
let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...init?.headers,
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(0, tr('Could not reach the server. Please try again.'));
  }

  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const details: ApiErrorDetail[] = (body?.error?.details ?? []).map((d: ApiErrorDetail) => ({ ...d, message: tr(d.message) }));
    throw new ApiError(res.status, tr(body?.error?.message ?? `Request failed (${res.status})`), details);
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export const api = {
  // --- Auth ---
  login: (email: string, password: string) =>
    request<{ data: { token: string; expiresIn: string } }>('/auth/login', json('POST', { email, password })).then(
      (r) => r.data,
    ),
  me: () => request<{ data: { sub: string; role: string } }>('/auth/me').then((r) => r.data),
  /** Admin session without the login form, when the backend runs with PRESENTATION_MODE=true. */
  presentation: () =>
    request<{ data: { enabled: false } | { enabled: true; email: string; token: string } }>('/auth/presentation', {
      method: 'POST',
    }).then((r) => r.data),

  // --- Programs (public read, admin write) ---
  listPrograms: (signal?: AbortSignal) =>
    request<Page<Program>>('/programs?limit=100', { signal }).then((r) => r.data),
  createProgram: (input: ProgramInput) =>
    request<{ data: Program }>('/programs', json('POST', input)).then((r) => r.data),
  updateProgram: (id: number, input: ProgramInput) =>
    request<{ data: Program }>(`/programs/${id}`, json('PUT', input)).then((r) => r.data),
  deleteProgram: (id: number) => request<null>(`/programs/${id}`, { method: 'DELETE' }),

  // --- Inquiries (public create, admin read/edit/delete) ---
  createInquiry: (input: InquiryInput) =>
    request<{ data: { id: number }; message: string }>('/inquiries', json('POST', input)).then((r) => ({
      ...r,
      message: tr(r.message),
    })),
  listInquiries: (params: { page: number; status?: InquiryStatus }) => {
    const query = new URLSearchParams({ page: String(params.page), limit: '20' });
    if (params.status) query.set('status', params.status);
    return request<Page<Inquiry>>(`/inquiries?${query}`);
  },
  updateInquiry: (id: number, changes: Partial<InquiryInput & { status: InquiryStatus }>) =>
    request<{ data: Inquiry }>(`/inquiries/${id}`, json('PATCH', changes)).then((r) => r.data),
  deleteInquiry: (id: number) => request<null>(`/inquiries/${id}`, { method: 'DELETE' }),
};
