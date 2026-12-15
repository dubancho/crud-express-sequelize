import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { scrollToId } from '../../lib/smoothScroll';
import { CHAPTERS } from './StackIntro';

/** Fixed side index (desktop) that shows which chapter of "Under the hood" you are in. */
export function ChapterRail() {
  const { t } = useI18n();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollY, 'change', () => {
    const middle = window.innerHeight * 0.5;
    const first = document.getElementById(CHAPTERS[0].id);
    const last = document.getElementById(CHAPTERS[CHAPTERS.length - 1].id);
    if (!first || !last) return;
    setVisible(first.getBoundingClientRect().top <= middle && last.getBoundingClientRect().bottom >= middle);
    let current = 0;
    CHAPTERS.forEach((c, i) => {
      const el = document.getElementById(c.id);
      if (el && el.getBoundingClientRect().top <= middle) current = i;
    });
    setActive(current);
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label={t.stack.intro.rail}
          className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 lg:block xl:left-7"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.4 }}
        >
          <ol className="space-y-3">
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => scrollToId(c.id)}
                  aria-current={i === active ? 'step' : undefined}
                  aria-label={`${c.index} ${t.stack.intro.chapters[i].label}`}
                  title={t.stack.intro.chapters[i].label}
                  className="group flex items-center gap-2.5 text-left"
                >
                  <span
                    className={`h-px transition-all duration-500 ${i === active ? 'w-7 bg-primary' : 'w-3 bg-white/25 group-hover:w-5'}`}
                  />
                  <span
                    className={`text-[10px] uppercase tracking-[0.18em] transition-colors ${
                      i === active ? 'text-primary' : 'text-gray-600 group-hover:text-gray-400'
                    }`}
                  >
                    {c.index}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
