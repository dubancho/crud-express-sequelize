/** HTTP client for the public playground endpoints (/api/playground/coffees). */

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';
export const PLAYGROUND_PATH = '/playground/coffees';

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
export type Roast = 'light' | 'medium' | 'dark';
export const ROASTS: Roast[] = ['light', 'medium', 'dark'];

export interface CoffeeInput {
  name: string;
  origin: string;
  roast: Roast;
  price: number;
}

export interface Coffee extends CoffeeInput {
  id: number;
}

/** Everything the demo shows about one exchange with the API. */
export interface PlaygroundResponse {
  ok: boolean;
  status: number;
  statusText: string;
  /** Round-trip time in milliseconds. */
  ms: number;
  /** Parsed JSON body, or null (204 or a body that is not JSON). */
  body: any;
  /** SQL statements Sequelize ran for this request (X-Executed-SQL header). */
  sql: string[];
}

/** Reads the X-Executed-SQL header: base64 of a JSON array of the statements Sequelize ran. */
function readExecutedSql(res: Response): string[] {
  const header = res.headers.get('X-Executed-SQL');
  if (!header) return [];
  try {
    const bytes = Uint8Array.from(atob(header), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return [];
  }
}

/** Sends one request to the playground. Network failures reject; HTTP errors resolve with ok: false. */
async function send(method: Method | 'POST', path: string, data?: CoffeeInput): Promise<PlaygroundResponse> {
  const started = performance.now();
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const ms = Math.round(performance.now() - started);
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, statusText: res.statusText, ms, body, sql: readExecutedSql(res) };
}

export const playgroundApi = {
  /** The path a request goes to: the collection, or one row when an id is given. */
  path: (id?: number | null) => `${PLAYGROUND_PATH}${id != null ? `/${id}` : ''}`,

  async list(): Promise<Coffee[]> {
    const res = await send('GET', PLAYGROUND_PATH);
    return res.ok ? res.body.data : [];
  },

  send,

  reset: () => send('POST', `${PLAYGROUND_PATH}/reset`),
};
