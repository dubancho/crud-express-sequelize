import { PillButton } from '../components/ui';
import { WordsPullUpMultiStyle } from '../components/WordsPullUpMultiStyle';
import { PRIMARY } from '../lib/motion';
import { useI18n } from '../lib/i18n';
import { useStudio } from '../lib/studio';

/** Last screen: call to action back into the CRUD console, plus the author and a quote. */
export function Closing() {
  const { openConsole } = useStudio();
  const { t, lang } = useI18n();
  return (
    <section className="relative bg-black px-4 pb-24 pt-24 sm:px-6 sm:pb-28 sm:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <WordsPullUpMultiStyle
          key={lang}
          className="text-5xl leading-[0.9] tracking-[-0.04em] sm:text-7xl lg:text-8xl"
          segments={[
            { text: t.closing.title.before, style: { color: PRIMARY } },
            { text: t.closing.title.accent, className: 'font-serif italic', style: { color: PRIMARY } },
          ]}
        />
        <p className="mt-6 max-w-md text-sm text-gray-400 sm:text-base">
          {t.closing.body}
        </p>
        <PillButton className="mt-8" onClick={() => openConsole()}>
          {t.hero.cta}
        </PillButton>
      </div>

      <footer className="mx-auto mt-24 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-500 sm:flex-row">
        <p>{t.closing.footer}</p>
        <figure className="text-center sm:text-right">
          <blockquote className="font-serif text-sm italic text-primary/70">{t.closing.quote.text}</blockquote>
          <figcaption className="mt-0.5 text-[11px] text-gray-600">
            <cite className="not-italic">{t.closing.quote.author}</cite>
          </figcaption>
        </figure>
      </footer>
    </section>
  );
}
