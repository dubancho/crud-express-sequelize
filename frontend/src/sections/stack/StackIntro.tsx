import { motion, useTransform } from 'framer-motion';
import { CARD_VIDEO } from '../../lib/media';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { scrollToId } from '../../lib/smoothScroll';
import { useChapterProgress } from './useChapterProgress';

/** Section ids of the four chapters; their labels live in the dictionaries (t.stack.intro.chapters). */
export const CHAPTERS = [
  { id: 'stack-framework', index: '01' },
  { id: 'stack-orm', index: '02' },
  { id: 'api', index: '03' },
  { id: 'stack-database', index: '04' },
] as const;

/** "Under the hood": the studio video opens from a small window to the full screen as you scroll. */
export function StackIntro() {
  const { ref, progress, isDesktop } = useChapterProgress<HTMLElement>();
  const { t } = useI18n();

  const clipPath = useTransform(
    progress,
    [0, 0.55],
    ['inset(24% 30% 24% 30% round 32px)', 'inset(0% 0% 0% 0% round 32px)'],
  );
  const videoScale = useTransform(progress, [0, 0.55], [1.25, 1]);
  const titleY = useTransform(progress, [0, 0.55], ['0%', '-30%']);
  const titleScale = useTransform(progress, [0, 0.55], [1, 0.82]);
  const listOpacity = useTransform(progress, [0.5, 0.75], [0, 1]);
  const listY = useTransform(progress, [0.5, 0.75], [30, 0]);

  return (
    <section id="stack" ref={ref} className="relative bg-black lg:h-[240vh]" aria-labelledby="stack-title">
      <div className="flex h-[100svh] items-center justify-center p-4 md:p-6 lg:sticky lg:top-0">
        <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem]">
          <motion.div className="absolute inset-0" style={isDesktop ? { clipPath } : undefined}>
            <motion.video
              className="absolute inset-0 h-full w-full object-cover"
              style={isDesktop ? { scale: videoScale } : undefined}
              src={CARD_VIDEO}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden
            />
            <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80" />
          </motion.div>

          <div className="relative flex h-full flex-col items-center justify-center px-4 text-center">
            <motion.div style={isDesktop ? { y: titleY, scale: titleScale } : undefined}>
              <p className="text-[10px] uppercase tracking-[0.25em] text-primary sm:text-xs">{t.stack.intro.eyebrow}</p>
              <h2
                id="stack-title"
                className="mt-4 text-[17vw] leading-[0.85] tracking-[-0.06em] sm:text-[14vw] lg:text-[11vw]"
                style={{ color: PRIMARY }}
              >
                {t.stack.intro.title.before}
                <span className="font-serif italic tracking-[-0.02em]">{t.stack.intro.title.accent}</span>
                {t.stack.intro.title.after}
              </h2>
            </motion.div>

            <motion.ol
              style={isDesktop ? { opacity: listOpacity, y: listY } : undefined}
              className="mt-10 grid w-full max-w-4xl grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => scrollToId(c.id)}
                    className="group w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-left backdrop-blur transition-colors hover:border-primary/40"
                  >
                    <span className="font-serif text-lg italic text-primary/60">{c.index}</span>
                    <span className="mt-2 block text-sm text-primary">{t.stack.intro.chapters[i].label}</span>
                    <span className="block text-xs text-gray-400 group-hover:text-primary/70">{t.stack.intro.chapters[i].name}</span>
                  </button>
                </li>
              ))}
            </motion.ol>
          </div>
        </div>
      </div>
    </section>
  );
}
