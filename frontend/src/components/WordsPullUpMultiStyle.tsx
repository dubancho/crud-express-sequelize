import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { EASE_OUT_EXPO } from '../lib/motion';

export interface Segment {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

interface Props {
  segments: Segment[];
  className?: string;
  as?: 'h2' | 'h3' | 'p';
}

/** Like WordsPullUp, but each segment keeps its own className (e.g. serif italic). */
export function WordsPullUpMultiStyle({ segments, className = '', as: Tag = 'h2' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  const words = segments.flatMap((seg) =>
    seg.text
      .split(' ')
      .filter(Boolean)
      .map((word) => ({ word, className: seg.className ?? '', style: seg.style })),
  );

  return (
    <Tag className={className} aria-label={segments.map((s) => s.text).join(' ')}>
      <span ref={ref} className="inline-flex flex-wrap justify-center" aria-hidden>
        {words.map(({ word, className: wordClass, style }, i) => (
          <span key={i} className="overflow-hidden pb-[0.1em]">
            <motion.span
              className={`inline-block ${wordClass}`}
              style={style}
              initial={{ y: 20, opacity: 0 }}
              animate={inView ? { y: 0, opacity: 1 } : undefined}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EASE_OUT_EXPO }}
            >
              {word}
              {i < words.length - 1 && ' '}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
