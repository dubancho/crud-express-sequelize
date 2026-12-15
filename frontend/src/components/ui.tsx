import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X, type LucideIcon } from 'lucide-react';
import { cloneElement, useEffect, useId, useRef } from 'react';
import { EASE_OUT_EXPO, PRIMARY } from '../lib/motion';
import { useI18n } from '../lib/i18n';
import { lockScroll } from '../lib/smoothScroll';

export const fieldClass =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-primary placeholder:text-gray-500 outline-none transition-colors focus:border-primary/60 aria-[invalid=true]:border-red-400/60';

type FieldChild = React.ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>;

/** Label + control + error message, wired together for screen readers. */
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: FieldChild;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs text-gray-400">
        {label}
      </label>
      {cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {error ? (
        <span id={`${id}-error`} className="mt-1 block text-xs text-red-400">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className="mt-1 block text-xs text-gray-500">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

/** The cream pill with a black circle and arrow, as used by the hero CTA. */
export function PillButton({
  children,
  icon: Icon = ArrowRight,
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: LucideIcon }) {
  return (
    <button
      type="button"
      {...props}
      className={`group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 text-sm font-medium text-black transition-all duration-300 hover:gap-3 disabled:pointer-events-none disabled:opacity-60 sm:text-base ${className}`}
    >
      {children}
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform duration-300 group-hover:scale-110 sm:h-10 sm:w-10">
        <Icon className="h-4 w-4" style={{ color: PRIMARY }} />
      </span>
    </button>
  );
}

/** Quiet outlined pill for secondary actions. */
export function GhostButton({
  children,
  tone = 'default',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'default' | 'danger' }) {
  const toneClass =
    tone === 'danger'
      ? 'border-red-400/30 text-red-300 hover:border-red-400/70 hover:bg-red-400/10'
      : 'border-white/10 text-primary/80 hover:border-primary/40 hover:text-primary';
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs transition-colors disabled:pointer-events-none disabled:opacity-50 sm:text-sm ${toneClass} ${className}`}
    >
      {children}
    </button>
  );
}

/** Round icon-only button. */
export function IconButton({
  label,
  icon: Icon,
  tone = 'default',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; tone?: 'default' | 'danger' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/60 backdrop-blur transition-colors ${
        tone === 'danger' ? 'text-gray-400 hover:bg-red-400/20 hover:text-red-300' : 'text-gray-400 hover:bg-white/10 hover:text-primary'
      } ${className}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/** Dark overlay + #101010 panel, closes on Escape, backdrop click or the X button. */
export function Modal({
  open,
  onClose,
  labelledBy,
  className = 'max-w-lg',
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Runs once per opening, so typing never re-triggers the autofocus
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    document.addEventListener('keydown', onKey);
    lockScroll(true);
    const focusTimer = setTimeout(() => {
      panel.current?.querySelector<HTMLElement>('input, select, textarea, [data-autofocus]')?.focus();
    }, 60);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      lockScroll(false);
      previous?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={`relative w-full rounded-2xl bg-[#101010] md:rounded-[2rem] ${className}`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-primary"
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Maps the API's `details: [{ field, message }]` to `{ field: message }`; `items.2` becomes `items`. */
export function fieldErrors(details: { field: string; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of details) {
    const key = d.field.split('.')[0] || 'form';
    out[key] ??= d.message;
  }
  return out;
}
