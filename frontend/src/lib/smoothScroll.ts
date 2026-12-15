import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Inertial smooth scrolling (Lenis), the technique behind most "immersive scroll" sites.
 * Skipped for people who ask their OS for reduced motion.
 */
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({
    autoRaf: true,
    anchors: { offset: 0 }, // #about, #stack… links glide instead of jumping
    lerp: 0.09,
    // Let modals and code panels scroll natively
    prevent: (node) => !!node.closest?.('[data-lenis-prevent]'),
  });
  // Handy for debugging in the dev console; never shipped in production builds
  if (import.meta.env.DEV) (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
}

export function stopSmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

/** Pause page scrolling while a modal is open. */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: 'smooth' });
}
