import { motion, useTransform, type MotionValue } from 'framer-motion';

type Lang = 'ts' | 'sql' | 'bash' | 'json' | 'http';

const KEYWORDS: Record<Lang, string[]> = {
  ts: ['import', 'from', 'export', 'const', 'class', 'extends', 'declare', 'await', 'async', 'return', 'new', 'type', 'true', 'false', 'null'],
  sql: ['CREATE', 'TABLE', 'IF', 'NOT', 'EXISTS', 'INTEGER', 'PRIMARY', 'KEY', 'AUTOINCREMENT', 'VARCHAR', 'NULL', 'UNIQUE', 'DEFAULT', 'JSON', 'DATETIME', 'TEXT', 'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'LIMIT', 'OFFSET', 'ORDER', 'BY', 'INDEX', 'ON', 'AS'],
  bash: ['curl'],
  json: ['true', 'false', 'null'],
  http: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HTTP/1.1'],
};

const COMMENT: Record<Lang, string> = {
  ts: '\\/\\/.*$',
  sql: '--.*$',
  bash: '^\\s*#.*$',
  json: '(?!)',
  http: '(?!)',
};

const tokenRegex = (lang: Lang) =>
  new RegExp(
    `(${COMMENT[lang]})|('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*"|\`(?:[^\`\\\\]|\\\\.)*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|((?<=\\s)--?[A-Za-z][\\w-]*)|([A-Za-z_$][\\w$/.]*)`,
    'gm',
  );

/** Tiny highlighter: comments, strings, numbers, flags and keywords in the site's warm palette. */
function highlight(line: string, lang: Lang) {
  const keywords = new Set(KEYWORDS[lang]);
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(tokenRegex(lang))) {
    const [text, comment, str, num, flag, word] = m;
    const i = m.index ?? 0;
    if (i > last) out.push(line.slice(last, i));
    let cls = '';
    if (comment) cls = 'text-gray-600 italic';
    else if (str) cls = lang === 'json' && line.slice(i + text.length).trimStart().startsWith(':') ? 'text-primary/90' : 'text-[#C8B58E]';
    else if (num || flag) cls = 'text-[#A9BBA2]';
    else if (word && keywords.has(word)) cls = 'text-primary';
    out.push(cls ? <span key={i} className={cls}>{text}</span> : text);
    last = i + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

function RevealLine({ progress, at, children }: { progress: MotionValue<number>; at: number; children: React.ReactNode }) {
  const opacity = useTransform(progress, [at - 0.04, at], [0.12, 1]);
  const x = useTransform(progress, [at - 0.04, at], [-6, 0]);
  return <motion.div style={{ opacity, x }}>{children}</motion.div>;
}

interface Props {
  code: string;
  lang: Lang;
  title?: string;
  /** Reveal the lines one by one as `progress` goes from start to end. */
  reveal?: { progress: MotionValue<number>; start: number; end: number };
  className?: string;
}

export function CodeBlock({ code, lang, title, reveal, className = '' }: Props) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <figure className={`flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#0b0b0b] ${className}`}>
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 text-[11px] text-gray-500">
          <span className="flex gap-1" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-white/10" />
            <span className="h-2 w-2 rounded-full bg-white/10" />
            <span className="h-2 w-2 rounded-full bg-white/10" />
          </span>
          {title}
        </figcaption>
      )}
      <pre data-lenis-prevent className="min-h-0 overflow-auto px-4 py-3 font-mono text-[11px] leading-[1.65] text-gray-400 sm:text-xs">
        <code>
          {lines.map((line, i) => {
            const content = line ? highlight(line, lang) : ' ';
            if (!reveal) return <div key={i}>{content}</div>;
            const at = reveal.start + ((reveal.end - reveal.start) * (i + 1)) / lines.length;
            return (
              <RevealLine key={i} progress={reveal.progress} at={at}>
                {content}
              </RevealLine>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}
