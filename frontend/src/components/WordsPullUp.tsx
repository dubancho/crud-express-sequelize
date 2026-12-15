import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { EASE_OUT_EXPO } from '../lib/motion';

interface WordsPullUpProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  /** Adds a superscript * on the last letter of the last word */
  showAsterisk?: boolean;
  delay?: number;
}

export function WordsPullUp({ text, className = '', style, showAsterisk = false, delay = 0 }: WordsPullUpProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true });
  const words = text.split(' ');

  return (
    <h1 ref={ref} className={`flex flex-wrap ${className}`} style={style} aria-label={text}>
      {words.map((word, i) => {
        const isLast = i === words.length - 1;
        const withAsterisk = showAsterisk && isLast;
        const last = word.slice(-1);
        // capitals are taller, so the asterisk sits higher on them
        const asteriskTop = last === last.toUpperCase() && last !== last.toLowerCase() ? 'top-[0.1em]' : 'top-[0.65em]';

        return (
          <span key={i} className={`overflow-hidden pb-[0.05em] ${withAsterisk ? 'pr-[0.12em]' : ''}`} aria-hidden>
            <motion.span
              className="relative inline-block"
              initial={{ y: 20, opacity: 0 }}
              animate={inView ? { y: 0, opacity: 1 } : undefined}
              transition={{ duration: 0.8, delay: delay + i * 0.08, ease: EASE_OUT_EXPO }}
            >
              {withAsterisk ? (
                <>
                  {word.slice(0, -1)}
                  <span className="relative inline-block">
                    {last}
                    <span className={`absolute ${asteriskTop} -right-[0.3em] text-[0.31em]`}>*</span>
                  </span>
                </>
              ) : (
                word
              )}
              {!isLast && ' '}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
}
