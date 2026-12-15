import { AnimatePresence, motion } from 'framer-motion';
import { Database } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { EASE_OUT_EXPO } from '../lib/motion';

export interface SqlEntry {
  id: number;
  method: string;
  path: string;
  status: number;
  statements: string[];
}

/** Reads the X-Executed-SQL header: base64 of a JSON array of the statements Sequelize ran. */
export function readExecutedSql(res: Response): string[] {
  const header = res.headers.get('X-Executed-SQL');
  if (!header) return [];
  try {
    const bytes = Uint8Array.from(atob(header), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return [];
  }
}

const VERB_STYLE: Record<string, string> = {
  INSERT: 'bg-[#A9BBA2]/20 text-[#A9BBA2]',
  UPDATE: 'bg-[#C8B58E]/20 text-[#C8B58E]',
  DELETE: 'bg-red-400/15 text-red-300',
  SELECT: 'bg-white/5 text-gray-500',
};

/**
 * Sequelize logs "SQL; {"$1": value, ...}". Puts each bound value back in its place,
 * highlighted, so the statement reads naturally.
 */
function Statement({ text }: { text: string }) {
  const match = text.match(/^([\s\S]*?);\s*(\{[\s\S]*\})$/);
  const sql = match ? match[1] : text.replace(/;$/, '');
  let params: Record<string, unknown> = {};
  try {
    params = match ? JSON.parse(match[2]) : {};
  } catch {
    /* keep the placeholders */
  }
  const verb = sql.split(/\s+/)[0].toUpperCase();
  const isWrite = verb !== 'SELECT';
  const pieces = sql.split(/(\$\d+)/g);

  return (
    <li className={`flex items-start gap-2 ${isWrite ? '' : 'opacity-60'}`}>
      <span className={`mt-[1px] shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${VERB_STYLE[verb] ?? VERB_STYLE.SELECT}`}>{verb}</span>
      <code className="line-clamp-3 break-all font-mono text-[12px] leading-relaxed text-gray-400">
        {pieces.map((piece, i) => {
          if (!/^\$\d+$/.test(piece) || !(piece in params)) return piece.replace(/`/g, '');
          const value = params[piece];
          return (
            <span key={i} className="text-primary">
              {typeof value === 'string' ? `'${value}'` : String(value)}
            </span>
          );
        })}
      </code>
    </li>
  );
}

/** Live log of the SQL each demo request ran on SQLite, newest first. */
export function SqlLog({ entries }: { entries: SqlEntry[] }) {
  const { t } = useI18n();
  const d = t.playground.db;
  const latest = entries.slice(0, 2);

  return (
    <div className="overflow-hidden rounded-2xl bg-[#101010] ring-1 ring-white/5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-4 py-2.5">
        <p className="flex items-center gap-2 text-xs text-primary">
          <Database className="h-3.5 w-3.5" aria-hidden />
          {d.title}
          <span className="relative flex h-1.5 w-1.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A9BBA2]/70 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#A9BBA2]" />
          </span>
        </p>
        <p className="text-[10px] text-gray-500">{d.subtitle}</p>
      </div>
      <div className="px-4 py-3" aria-live="polite">
        {latest.length === 0 ? (
          <p className="py-2 text-xs text-gray-500">{d.waiting}</p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {latest.map((entry, index) => (
                <motion.li
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: -10, backgroundColor: 'rgba(222,219,200,0.10)' }}
                  animate={{ opacity: index === 0 ? 1 : 0.45, y: 0, backgroundColor: 'rgba(222,219,200,0)' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  className="-mx-2 rounded-lg px-2 py-1"
                >
                  <p className="mb-1.5 font-mono text-[11px] text-gray-500">
                    <span className="text-primary/80">{entry.method}</span> {entry.path} · {entry.status}
                  </p>
                  {entry.statements.length === 0 ? (
                    <p className="text-[11px] italic text-gray-500">{d.none}</p>
                  ) : (
                    <ul className="space-y-1">
                      {entry.statements.map((s, i) => (
                        <Statement key={i} text={s} />
                      ))}
                    </ul>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
