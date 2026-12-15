import { AnimatePresence, motion } from 'framer-motion';
import { Dices, RotateCcw, Send } from 'lucide-react';
import { useMemo } from 'react';
import { Accent, Rich } from '../../components/Rich';
import { SqlLog } from '../../components/SqlLog';
import { Field, fieldClass, GhostButton, PillButton } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { EASE_OUT_EXPO, PRIMARY } from '../../lib/motion';
import { type Method, type Roast, ROASTS } from '../../lib/playgroundApi';
import { CodeBlock } from '../stack/CodeBlock';
import { usePlayground } from './usePlayground';

const METHODS: Method[] = ['GET', 'POST', 'PUT', 'DELETE'];

const METHOD_STYLE: Record<Method, { active: string; idle: string }> = {
  GET: { active: 'bg-primary/15 text-primary ring-1 ring-primary/50', idle: 'text-primary/60' },
  POST: { active: 'bg-primary text-black', idle: 'text-primary/60' },
  PUT: { active: 'bg-[#C8B58E]/20 text-[#C8B58E] ring-1 ring-[#C8B58E]/40', idle: 'text-[#C8B58E]/60' },
  DELETE: { active: 'bg-red-400/15 text-red-300 ring-1 ring-red-400/40', idle: 'text-red-300/60' },
};

/** Live demo: a small REST client that sends real requests to the playground endpoints. */
export function Playground() {
  const { t } = useI18n();
  const p = t.playground;
  const {
    rows,
    method,
    selectedId,
    form,
    result,
    errors,
    busy,
    resetting,
    flashId,
    sqlLog,
    hasBody,
    canSend,
    requestText,
    chooseMethod,
    selectRow,
    chooseTarget,
    setField: set,
    rollMock,
    send,
    reset,
  } = usePlayground();

  const price = useMemo(
    () => new Intl.NumberFormat(t.meta.locale, { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }),
    [t.meta.locale],
  );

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
                <GhostButton onClick={rollMock} title={p.mock}>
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
