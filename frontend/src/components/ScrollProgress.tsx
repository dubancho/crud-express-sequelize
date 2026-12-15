import { motion, useScroll, useSpring } from 'framer-motion';

/** Thin cream line at the top of the viewport that fills as you scroll the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-primary"
      style={{ scaleX }}
    />
  );
}
