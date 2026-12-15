import { useScroll } from 'framer-motion';
import { useRef } from 'react';
import { AnimatedLetter } from './AnimatedLetter';

/** Paragraph whose characters light up one by one as it scrolls through the viewport. */
export function ScrollRevealText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });

  const total = text.length;
  let index = 0;

  return (
    <p ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, w, words) => {
        // Keep each word together so lines only break between words
        const letters = word.split('').map((char) => {
          const i = index++;
          return <AnimatedLetter key={i} char={char} index={i} total={total} progress={scrollYProgress} />;
        });
        const spaceIndex = index++;
        return (
          <span key={w} aria-hidden>
            <span className="inline-block">{letters}</span>
            {w < words.length - 1 && (
              <AnimatedLetter char=" " index={spaceIndex} total={total} progress={scrollYProgress} />
            )}
          </span>
        );
      })}
    </p>
  );
}
