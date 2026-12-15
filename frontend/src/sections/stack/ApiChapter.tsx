import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { Globe, Lock, Play } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Accent, Rich } from '../../components/Rich';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { EMPTY_BODY, ENDPOINTS, ERROR_EXAMPLE, type Endpoint, type Method } from './apiExamples';
import { ChapterHeading } from './ChapterHeading';
import { CodeBlock } from './CodeBlock';
import { useChapterProgress } from './useChapterProgress';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

const METHOD_STYLE: Record<Method, string> = {
  GET: 'border border-primary/40 text-primary',
  POST: 'bg-primary text-black',
  PUT: 'bg-[#C8B58E]/15 text-[#C8B58E]',
  PATCH: 'bg-[#C8B58E]/15 text-[#C8B58E]',
  DELETE: 'bg-red-400/15 text-red-300',
};

/** Sends a public GET from the browser and keeps the real answer. */
function useLiveRequest(path: string | undefined) {
  const { t } = useI18n();
  const [state, setState] = useState<{ status: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!path) return;
    setBusy(true);
    const started = performance.now();
    try {
      const res = await fetch(`${API_BASE}${path}`);
      const json = await res.json();
      const ms = Math.round(performance.now() - started);
      setState({ status: `${res.status} ${res.statusText || 'OK'} · ${ms} ms · ${t.stack.api.live}`, body: JSON.stringify(json, null, 2) });
    } catch {
      setState({ status: t.stack.api.networkError, body: t.stack.api.networkErrorBody });
    } finally {
      setBusy(false);
    }
  }

  return { state, busy, send };
}

function EndpointCard({ endpoint, index }: { endpoint: Endpoint; index: number }) {
  const { t } = useI18n();
  const a = t.stack.api;
  const request = useLiveRequest(endpoint.live);
  const live = endpoint.live ? request : null;
  const status = live?.state?.status ?? endpoint.status;
  const body = live?.state?.body ?? (endpoint.response === EMPTY_BODY ? a.emptyBody : endpoint.response);

  return (
    <article className="relative flex w-full shrink-0 flex-col overflow-hidden rounded-2xl bg-[#212121] p-5 sm:p-6 lg:h-[min(640px,80vh)] lg:w-[440px]">
      <span
        aria-hidden
        className="pointer-events-none absolute -right-2 -top-6 select-none font-serif text-[140px] italic leading-none text-transparent"
        style={{ WebkitTextStroke: '1px rgba(222,219,200,0.12)' }}
      >
        {endpoint.op === 'Auth' ? '§' : endpoint.op}
      </span>

      <div className="relative flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-gray-500">
        <span>{String(index + 1).padStart(2, '0')}</span>
        <span>{a.ops[endpoint.op]}</span>
      </div>

      <h3 className="relative mt-4 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${METHOD_STYLE[endpoint.method]}`}>
          {endpoint.method}
        </span>
        <code className="font-mono text-sm" style={{ color: PRIMARY }}>
          /api{endpoint.path}
        </code>
      </h3>

      <p className="relative mt-3 flex items-center gap-1.5 text-xs text-gray-500">
        {endpoint.access === 'admin' ? (
          <>
            <Lock className="h-3 w-3 text-primary/70" /> {a.admin}
          </>
        ) : (
          <>
            <Globe className="h-3 w-3" /> {a.public}
          </>
        )}
      </p>
      <p className="relative mt-3 text-sm leading-snug text-gray-400">{a.summaries[index]}</p>

      <div className="relative mt-4 min-h-0 flex-1 space-y-2 overflow-hidden">
        <CodeBlock code={endpoint.request} lang="bash" title={a.request} />
        <CodeBlock code={body} lang="json" title={`${a.response} · ${status}`} className="max-h-[230px]" />
      </div>

      {live && (
        <button
          type="button"
          onClick={live.send}
          disabled={live.busy}
          className="relative mt-4 inline-flex items-center gap-2 self-start rounded-full bg-primary py-1.5 pl-4 pr-1.5 text-sm font-medium text-black transition-all hover:gap-3 disabled:opacity-60"
        >
          {live.busy ? a.sending : live.state ? a.sendAgain : a.send}
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black">
            <Play className="h-3 w-3" style={{ color: PRIMARY }} />
          </span>
        </button>
      )}
    </article>
  );
}

/** Chapter 03: a horizontal track of endpoint cards, scrubbed by vertical scrolling. */
export function ApiChapter() {
  const { ref, progress, enter, isDesktop } = useChapterProgress<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [current, setCurrent] = useState(0);
  const { t } = useI18n();
  const a = t.stack.api;

  useLayoutEffect(() => {
    if (!isDesktop || !trackRef.current) {
      setDistance(0);
      return;
    }
    const track = trackRef.current;
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isDesktop]);

  const x = useTransform(progress, [0, 1], [0, -distance]);
  const bar = useTransform(progress, [0, 1], [0, 1]);
  useMotionValueEvent(progress, 'change', (p) => {
    setCurrent(Math.min(ENDPOINTS.length, Math.max(1, Math.round(p * (ENDPOINTS.length + 1)))));
  });

  return (
    <section
      id="api"
      ref={ref}
      className="relative bg-black"
      style={isDesktop ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.12]" />
      <div className="relative lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <motion.div
          ref={trackRef}
          style={isDesktop ? { x } : undefined}
          className="flex flex-col gap-3 px-6 py-20 sm:px-10 lg:w-max lg:px-24 lg:flex-row lg:items-center lg:gap-2 lg:py-0"
        >
          <div className="w-full shrink-0 lg:w-[520px] lg:pr-16">
            <ChapterHeading
              index="03"
              eyebrow={a.eyebrow}
              progress={enter}
              title={<Accent value={a.title} />}
            >
              <p>{a.intro}</p>
              <ul className="space-y-1.5 text-sm">
                {a.rules.map((rule) => (
                  <li key={rule.label}>
                    <span className="text-primary">{rule.label}</span> <Rich text={rule.text} />
                  </li>
                ))}
              </ul>
              <p className="text-xs text-gray-500">
                <Rich text={a.also} />
                <span className="hidden lg:inline">{a.scrollHint}</span>
              </p>
            </ChapterHeading>
          </div>

          {ENDPOINTS.map((endpoint, i) => (
            <EndpointCard key={`${endpoint.method}-${endpoint.path}`} endpoint={endpoint} index={i} />
          ))}

          <article className="flex w-full shrink-0 flex-col justify-center rounded-2xl border border-dashed border-white/15 p-6 lg:h-[min(640px,80vh)] lg:w-[440px]">
            <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500">{a.errors.eyebrow}</p>
            <h3 className="mt-3 text-2xl" style={{ color: PRIMARY }}>
              <Accent value={a.errors.title} />
            </h3>
            <p className="mt-3 text-sm text-gray-400">
              {a.errors.body}
            </p>
            <CodeBlock code={ERROR_EXAMPLE} lang="json" title={`${a.response} · 400 Bad Request`} className="mt-5" />
          </article>
          <div className="hidden w-[8vw] shrink-0 lg:block" aria-hidden />
        </motion.div>

        {isDesktop && (
          <div className="absolute inset-x-24 bottom-8 flex items-center gap-4 text-xs text-gray-500">
            <span className="font-mono tabular-nums text-primary">
              {String(current).padStart(2, '0')} / {String(ENDPOINTS.length).padStart(2, '0')}
            </span>
            <span className="relative h-px flex-1 bg-white/10">
              <motion.span className="absolute inset-0 origin-left bg-primary/70" style={{ scaleX: bar }} />
            </span>
            <span>{a.counter}</span>
          </div>
        )}
      </div>
    </section>
  );
}
