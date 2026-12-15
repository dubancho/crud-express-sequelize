import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Accent, Rich } from '../../components/Rich';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { ChapterHeading, Fact } from './ChapterHeading';
import { useChapterProgress } from './useChapterProgress';

/** Source file of each layer; names and descriptions come from the dictionaries. */
const LAYER_FILES = [
  'frontend · lib/api.ts',
  'src/app.ts',
  'middlewares/auth.ts',
  'program.routes.ts',
  'program.controller.ts',
  'program.service.ts',
  'program.repository.ts',
  'JSON',
];

interface LayerInfo {
  name: string;
  detail: string;
  file: string;
}

const START = 0.22;
const END = 0.85;
const layerAt = (i: number) => START + ((END - START) * i) / (LAYER_FILES.length - 1);

function Layer({ layer, index, progress }: { layer: LayerInfo; index: number; progress: MotionValue<number> }) {
  const at = layerAt(index);
  const opacity = useTransform(progress, [at - 0.06, at], [0.28, 1]);
  const borderColor = useTransform(progress, [at - 0.06, at, at + 0.08], ['rgba(255,255,255,0.05)', 'rgba(222,219,200,0.55)', 'rgba(255,255,255,0.08)']);
  const dot = useTransform(progress, [at - 0.06, at], ['rgba(255,255,255,0.15)', 'rgba(222,219,200,1)']);

  return (
    <motion.li style={{ opacity }} className="relative flex items-center gap-4 pl-8">
      <motion.span style={{ backgroundColor: dot }} className="absolute left-[7px] h-2.5 w-2.5 rounded-full" aria-hidden />
      <motion.div style={{ borderColor }} className="flex min-w-0 flex-1 items-center justify-between gap-4 rounded-xl border bg-[#141414] px-4 py-2.5">
        <div className="min-w-0">
          <p className="text-sm" style={{ color: PRIMARY }}>
            {layer.name}
          </p>
          <p className="truncate text-xs text-gray-500">{layer.detail}</p>
        </div>
        <code className="hidden shrink-0 font-mono text-[10px] text-gray-600 xl:block">{layer.file}</code>
      </motion.div>
    </motion.li>
  );
}

/** Chapter 01: the request travels down the Express layers as you scroll. */
export function FrameworkChapter() {
  const { ref, progress, enter } = useChapterProgress<HTMLElement>();
  const { t } = useI18n();
  const c = t.stack.framework;
  const travel = useTransform(progress, [START, END], ['0%', '100%']);
  const trail = useTransform(progress, [START, END], [0, 1]);

  return (
    <section id="stack-framework" ref={ref} className="relative bg-black lg:h-[260vh]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 lg:sticky lg:px-24 lg:top-0 lg:h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-0">
        <div>
          <ChapterHeading
            index="01"
            eyebrow={c.eyebrow}
            progress={enter}
            title={<Accent value={c.title} />}
          >
            {c.body.map((paragraph) => (
              <p key={paragraph}>
                <Rich text={paragraph} />
              </p>
            ))}
          </ChapterHeading>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {c.facts.map((fact, i) => (
              <Fact key={fact.label} progress={enter} at={0.7 + i * 0.06} label={fact.label} value={fact.value} />
            ))}
          </div>
        </div>

        <div className="relative">
          <p className="mb-4 text-xs text-gray-500">
            {c.pathLabel} · <span className="text-primary/70">backend/src/modules/programs</span>
          </p>
          <ol className="relative space-y-2">
            {/* Rail and the request travelling along it */}
            <span className="absolute bottom-5 left-[11px] top-5 w-px bg-white/10" aria-hidden>
              <motion.span className="absolute inset-x-0 top-0 origin-top bg-primary/60" style={{ scaleY: trail, height: '100%' }} />
              <motion.span
                className="absolute -left-[5px] h-[11px] w-[11px] rounded-full bg-primary shadow-[0_0_24px_6px_rgba(222,219,200,0.35)]"
                style={{ top: travel }}
              />
            </span>
            {c.layers.map((layer, i) => (
              <Layer key={LAYER_FILES[i]} layer={{ ...layer, file: LAYER_FILES[i] }} index={i} progress={progress} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
