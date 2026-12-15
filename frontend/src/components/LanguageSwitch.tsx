import { motion } from 'framer-motion';
import { Languages } from 'lucide-react';
import { useI18n, type Lang } from '../lib/i18n';

const OPTIONS: { value: Lang; short: string }[] = [
  { value: 'en', short: 'EN' },
  { value: 'es', short: 'ES' },
];

/** EN / ES pill, shown in the bottom-right corner next to the music button. */
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t.language.group}
      className="flex items-center gap-1 rounded-full border border-white/10 bg-black/80 p-1 pl-3 shadow-lg backdrop-blur"
    >
      <Languages className="mr-1 h-3.5 w-3.5 text-primary/60" aria-hidden />
      <span className="relative flex">
      {/* Sliding highlight: a plain transform, so it stays put while the page scrolls */}
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 w-10 rounded-full bg-primary"
        initial={false}
        animate={{ x: lang === 'es' ? 40 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      />
      {OPTIONS.map((option) => {
        const active = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            aria-pressed={active}
            aria-label={t.language[option.value]}
            title={t.language[option.value]}
            onClick={() => setLang(option.value)}
            className={`relative w-10 rounded-full py-1.5 text-xs font-bold transition-colors ${
              active ? 'text-black' : 'text-primary/70 hover:text-primary'
            }`}
          >
            <span className="relative">{option.short}</span>
          </button>
        );
      })}
      </span>
    </div>
  );
}
