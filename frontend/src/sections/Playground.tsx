import { AnimatePresence, motion } from 'framer-motion';
import { Dices, RotateCcw, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readExecutedSql, SqlLog, type SqlEntry } from '../components/SqlLog';
import { Accent, Rich } from '../components/Rich';
import { Field, fieldClass, GhostButton, PillButton } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { translateApiMessage } from '../lib/i18n/apiMessages';
import { EASE_OUT_EXPO, PRIMARY } from '../lib/motion';
import { CodeBlock } from './stack/CodeBlock';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';
const PATH = '/playground/coffees';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Roast = 'light' | 'medium' | 'dark';

interface CoffeeInput {
  name: string;
  origin: string;
  roast: Roast;
  price: number;
}
interface Coffee extends CoffeeInput {
  id: number;
}

const METHODS: Method[] = ['GET', 'POST', 'PUT', 'DELETE'];
const ROASTS: Roast[] = ['light', 'medium', 'dark'];

const METHOD_STYLE: Record<Method, { active: string; idle: string }> = {
  GET: { active: 'bg-primary/15 text-primary ring-1 ring-primary/50', idle: 'text-primary/60' },
  POST: { active: 'bg-primary text-black', idle: 'text-primary/60' },
  PUT: { active: 'bg-[#C8B58E]/20 text-[#C8B58E] ring-1 ring-[#C8B58E]/40', idle: 'text-[#C8B58E]/60' },
  DELETE: { active: 'bg-red-400/15 text-red-300 ring-1 ring-red-400/40', idle: 'text-red-300/60' },
};

/** Extra mock coffees the dice pick from, so POST always has realistic data at hand. */
const MOCK_POOL: CoffeeInput[] = [
  { name: 'Salento Honey', origin: 'Quindío', roast: 'medium', price: 46000 },
  { name: 'Cauca Volcánico', origin: 'Cauca', roast: 'dark', price: 39000 },
  { name: 'Tolima Lavado', origin: 'Tolima', roast: 'light', price: 41000 },
  { name: 'Santander Sombra', origin: 'Santander', roast: 'medium', price: 36000 },
  { name: 'Risaralda Rojo', origin: 'Risaralda', roast: 'dark', price: 33000 },
  { name: 'Boyacá Pink Bourbon', origin: 'Boyacá', roast: 'light', price: 72000 },
];

const randomMock = (current?: string) => {
  const pool = MOCK_POOL.filter((c) => c.name !== current);
  return { ...pool[Math.floor(Math.random() * pool.length)] };
};

interface Result {
  ok: boolean;
  status: string;
  body: string;
}

/** A real REST client on mock data: every button sends an actual request to the API. */
export function Playground() {
  const { t, lang } = useI18n();
  const p = t.playground;
  const [rows, setRows] = useState<Coffee[]>([]);
  const [method, setMethod] = useState<Method>('GET');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<CoffeeInput>(() => randomMock());
  const [result, setResult] = useState<Result | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [flashId, setFlashId] = useState<number | null>(null);
  const [sqlLog, setSqlLog] = useState<SqlEntry[]>([]);
  const sqlId = useRef(0);
  const logSql = useCallback((res: Response, method: string, path: string) => {
    const entry = { id: ++sqlId.current, method, path, status: res.status, statements: readExecutedSql(res) };
    setSqlLog((log) => [entry, ...log].slice(0, 6));
  }, []);

  const price = useMemo(
    () => new Intl.NumberFormat(t.meta.locale, { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }),
    [t.meta.locale],
  );

  const loadRows = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}${PATH}`);
      if (res.ok) setRows((await res.json()).data);
    } catch {
      /* the request panel shows network errors */
    }
  }, []);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  // Drop the selection if its row disappeared
  useEffect(() => {
    if (selectedId !== null && !rows.some((r) => r.id === selectedId)) setSelectedId(null);
  }, [rows, selectedId]);

  const selected = rows.find((r) => r.id === selectedId) ?? null;
  const needsId = method === 'PUT' || method === 'DELETE';
  const hasBody = method === 'POST' || method === 'PUT';
  const idInPath = method === 'POST' ? null : selectedId;
  const url = `/api${PATH}${idInPath !== null ? `/${idInPath}` : ''}`;
  const canSend = !busy && (!needsId || selectedId !== null);

  const requestText = useMemo(() => {
    const head = `${method} ${needsId && selectedId === null ? `/api${PATH}/:id` : url} HTTP/1.1\nHost: localhost:4000`;
    if (!hasBody) return head;
    return `${head}\nContent-Type: application/json\n\n${JSON.stringify(form, null, 2)}`;
  }, [method, needsId, selectedId, url, hasBody, form]);

  function chooseMethod(next: Method) {
    setMethod(next);
    setErrors({});
    if (next === 'PUT' && selected) setForm(toInput(selected));
    if (next === 'POST') setForm(randomMock());
  }

  function selectRow(row: Coffee) {
    setSelectedId(row.id);
    if (method === 'POST') setMethod('PUT');
    if (method === 'POST' || method === 'PUT') setForm(toInput(row));
    setErrors({});
  }

  function chooseTarget(value: string) {
    const row = rows.find((r) => r.id === Number(value));
    if (!row) return setSelectedId(null);
    setSelectedId(row.id);
    if (method === 'PUT') setForm(toInput(row));
  }

  async function send() {
    if (!canSend) return;
    setBusy(true);
    setErrors({});
    const started = performance.now();
    try {
      const res = await fetch(`${API_BASE}${url.replace(/^\/api/, '')}`, {
        method,
        headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
        body: hasBody ? JSON.stringify(form) : undefined,
      });
      const ms = Math.round(performance.now() - started);
      logSql(res, method, url);
      const json = res.status === 204 ? null : await res.json().catch(() => null);
      setResult({
        ok: res.ok,
        status: `${res.status} ${res.statusText} · ${ms} ms`,
        body: json === null ? t.stack.api.emptyBody : JSON.stringify(json, null, 2),
      });

      if (res.status === 400 && json?.error?.details) {
        const next: Record<string, string> = {};
        for (const d of json.error.details as { field: string; message: string }[]) {
          next[d.field] ??= translateApiMessage(d.message, lang);
        }
        setErrors(next);
      }
      if (res.ok && method !== 'GET') {
        await loadRows();
        if (method === 'POST') {
          setFlashId(json.data.id);
          setSelectedId(json.data.id);
          setForm(randomMock(form.name));
        }
        if (method === 'PUT') setFlashId(selectedId);
      }
      if (res.ok && method === 'GET' && selectedId !== null) setFlashId(selectedId);
    } catch {
      setResult({ ok: false, status: t.stack.api.networkError, body: JSON.stringify(p.networkError) });
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setResetting(true);
    try {
      const res = await fetch(`${API_BASE}${PATH}/reset`, { method: 'POST' });
      logSql(res, 'POST', `/api${PATH}/reset`);
      const json = await res.json();
      setResult({
        ok: res.ok,
        status: `${res.status} ${res.statusText} · POST /api${PATH}/reset`,
        body: JSON.stringify(json, null, 2),
      });
      if (res.ok) setRows(json.data);
    } catch {
      setResult({ ok: false, status: t.stack.api.networkError, body: JSON.stringify(p.networkError) });
    } finally {
      setResetting(false);
    }
  }

  // Clear the highlight after its animation
  useEffect(() => {
    if (flashId === null) return;
    const timer = setTimeout(() => setFlashId(null), 1600);
    return () => clearTimeout(timer);
  }, [flashId]);

  const set = <K extends keyof CoffeeInput>(key: K, value: CoffeeInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <section id="playground" className="relative bg-black px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="playground-title">
      <div className="mx-auto max-w-7xl lg:px-8">
        <motion.div
          className="max-w-2xl"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        >
          <p className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            {p.eyebrow}
          </p>
          <h2 id="playground-title" className="mt-5 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl xl:text-6xl" style={{ color: PRIMARY }}>
            <Accent value={p.title} />
          </h2>
          <p className="mt-6 text-sm leading-relaxed text-gray-400 sm:text-base">
            <Rich text={p.body} />
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {/* Request builder */}
          <motion.div
            className="flex flex-col rounded-2xl bg-[#212121] p-5 sm:p-6 lg:col-span-5"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.1 }}
          >
            <div role="tablist" aria-label="HTTP" className="grid grid-cols-4 gap-1 rounded-full bg-black/50 p-1">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={method === m}
                  onClick={() => chooseMethod(m)}
                  title={p.methods[m]}
                  className={`rounded-full py-2 font-mono text-[11px] font-bold transition-colors sm:text-xs ${
                    method === m ? METHOD_STYLE[m].active : `${METHOD_STYLE[m].idle} hover:text-primary`
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <p className="mt-4 min-h-[2.5rem] text-xs leading-relaxed text-gray-400 sm:text-sm">
              <span className="text-primary">{p.methods[method]}.</span> {p.hints[method]}
            </p>

            {method !== 'POST' && (
              <div className="mt-3">
                <Field label={p.target}>
                  <select className={fieldClass} value={selectedId ?? ''} onChange={(e) => chooseTarget(e.target.value)}>
                    {method === 'GET' ? <option value="" className="bg-[#101010]">{p.all}</option> : <option value="" disabled className="bg-[#101010]">{p.pickRow}</option>}
                    {rows.map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#101010]">
                        #{r.id} · {r.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            )}

            {hasBody && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <Field label={p.fields.name} error={errors.name}>
                    <input className={fieldClass} value={form.name} onChange={(e) => set('name', e.target.value)} />
                  </Field>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Field label={p.fields.origin} error={errors.origin}>
                    <input className={fieldClass} value={form.origin} onChange={(e) => set('origin', e.target.value)} />
                  </Field>
                </div>
                <Field label={p.fields.roast} error={errors.roast}>
                  <select className={fieldClass} value={form.roast} onChange={(e) => set('roast', e.target.value as Roast)}>
                    {ROASTS.map((r) => (
                      <option key={r} value={r} className="bg-[#101010]">
                        {p.roasts[r]}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={p.fields.price} error={errors.price}>
                  <input
                    className={fieldClass}
                    type="number"
                    inputMode="numeric"
                    step={1000}
                    value={Number.isNaN(form.price) ? '' : form.price}
                    onChange={(e) => set('price', e.target.valueAsNumber)}
                  />
                </Field>
              </div>
            )}

            <CodeBlock code={requestText} lang="http" title={p.request} className="mt-4" />

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <PillButton icon={Send} onClick={send} disabled={!canSend}>
                {busy ? p.sending : p.send}
              </PillButton>
              {method === 'POST' && (
                <GhostButton onClick={() => setForm(randomMock(form.name))} title={p.mock}>
                  <Dices className="h-4 w-4" /> {p.mock}
                </GhostButton>
              )}
            </div>
          </motion.div>

          {/* Live table + response */}
          <motion.div
            className="flex min-w-0 flex-col gap-4 lg:col-span-7"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.2 }}
          >
            <div className="overflow-hidden rounded-2xl bg-[#101010] ring-1 ring-white/5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-4 py-3">
                <p className="text-xs text-gray-500">
                  {p.table} <code className="text-primary">mock_coffees</code> · {p.rows(rows.length)}
                </p>
                <GhostButton onClick={reset} disabled={resetting} className="!py-1.5">
                  <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} /> {resetting ? p.resetting : p.reset}
                </GhostButton>
              </div>
              <div data-lenis-prevent className="max-h-[320px] overflow-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-[#101010] text-[10px] uppercase tracking-[0.14em] text-gray-500">
                    <tr>
                      <th className="px-4 py-2 font-normal">id</th>
                      <th className="px-2 py-2 font-normal">{p.fields.name}</th>
                      <th className="hidden px-2 py-2 font-normal sm:table-cell">{p.fields.origin}</th>
                      <th className="px-2 py-2 font-normal">{p.fields.roast}</th>
                      <th className="px-4 py-2 text-right font-normal">{p.fields.price}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {rows.map((row) => {
                        const isSelected = row.id === selectedId;
                        return (
                          <motion.tr
                            key={row.id}
                            layout
                            initial={{ opacity: 0, x: -16 }}
                            animate={{
                              opacity: 1,
                              x: 0,
                              backgroundColor: row.id === flashId ? 'rgba(222,219,200,0.18)' : isSelected ? 'rgba(222,219,200,0.07)' : 'rgba(0,0,0,0)',
                            }}
                            exit={{ opacity: 0, x: 24, transition: { duration: 0.3 } }}
                            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                            onClick={() => selectRow(row)}
                            className="cursor-pointer border-t border-white/5 text-gray-300 hover:text-primary"
                          >
                            <td className="px-4 py-2.5 font-mono text-[11px] text-gray-500">
                              <button
                                type="button"
                                aria-label={p.select(row.name)}
                                aria-pressed={isSelected}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectRow(row);
                                }}
                                className={isSelected ? 'text-primary' : ''}
                              >
                                #{row.id}
                              </button>
                            </td>
                            <td className="px-2 py-2.5 text-primary/90">{row.name}</td>
                            <td className="hidden px-2 py-2.5 sm:table-cell">{row.origin}</td>
                            <td className="px-2 py-2.5">{p.roasts[row.roast]}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{price.format(row.price)}</td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
                {rows.length === 0 && <p className="px-4 py-10 text-center text-sm text-gray-500">{p.empty}</p>}
              </div>
            </div>

            <SqlLog entries={sqlLog} />

            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key={result.status + result.body.length} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <CodeBlock
                    code={result.body}
                    lang="json"
                    title={`${p.response} · ${result.status}`}
                    className={`max-h-[300px] ${result.ok ? '' : 'ring-1 ring-red-400/30'}`}
                  />
                </motion.div>
              ) : (
                <motion.p key="waiting" className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-gray-500">
                  {p.waiting}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const toInput = ({ name, origin, roast, price }: Coffee): CoffeeInput => ({ name, origin, roast, price });
