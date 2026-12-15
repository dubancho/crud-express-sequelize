import { useScroll } from 'framer-motion';
import { useRef } from 'react';
import { useIsDesktop } from '../../lib/useMediaQuery';

/**
 * Scroll progress values for a chapter.
 * - `progress` (0 → 1): desktop runs it while the chapter's sticky screen is pinned;
 *   mobile (no pinning) runs it while the chapter crosses the viewport.
 * - `enter` (0 → 1): runs while the chapter scrolls into view, for headings and intros,
 *   so nothing is blank before the pin starts.
 */
export function useChapterProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const isDesktop = useIsDesktop();
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: isDesktop ? ['start start', 'end end'] : ['start 0.85', 'end 0.65'],
  });
  const { scrollYProgress: enter } = useScroll({
    target: ref,
    offset: isDesktop ? ['start 0.9', 'start start'] : ['start 0.95', 'start 0.35'],
  });
  return { ref, progress, enter, isDesktop };
}
