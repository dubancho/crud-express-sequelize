import { motion, useTransform, type MotionValue } from 'framer-motion';
import { PRIMARY } from '../../lib/motion';

/** Eyebrow + title + body that slide in at the start of each chapter. */
export function ChapterHeading({
  index,
  eyebrow,
  title,
  children,
  progress,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  children: React.ReactNode;
  progress: MotionValue<number>;
}) {
  // `progress` here is the chapter's `enter` value: 0 as it appears, 1 once pinned
  const y = useTransform(progress, [0, 0.7], [60, 0]);
  const opacity = useTransform(progress, [0, 0.55], [0, 1]);
  const bodyOpacity = useTransform(progress, [0.25, 0.85], [0, 1]);

  return (
    <div>
      <motion.div style={{ y, opacity }}>
        <p className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
          <span className="font-serif text-base normal-case italic tracking-normal text-primary/60 sm:text-lg">{index}</span>
          {eyebrow}
        </p>
        <h2 className="mt-5 text-4xl leading-[0.95] tracking-[-0.03em] sm:text-5xl xl:text-6xl" style={{ color: PRIMARY }}>
          {title}
        </h2>
      </motion.div>
      <motion.div style={{ opacity: bodyOpacity }} className="mt-6 space-y-3 text-sm leading-relaxed text-gray-400 sm:text-base">
        {children}
      </motion.div>
    </div>
  );
}

/** Small label/value pair used for the "facts" grids. */
export function Fact({ label, value, progress, at }: { label: string; value: React.ReactNode; progress: MotionValue<number>; at: number }) {
  const opacity = useTransform(progress, [at - 0.05, at], [0, 1]);
  const y = useTransform(progress, [at - 0.05, at], [12, 0]);
  return (
    <motion.div style={{ opacity, y }} className="border-t border-white/10 pt-3">
      <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500">{label}</p>
      <p className="mt-1 text-sm text-primary">{value}</p>
    </motion.div>
  );
}
