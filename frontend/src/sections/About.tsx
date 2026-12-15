import { ScrollRevealText } from '../components/ScrollRevealText';
import { WordsPullUpMultiStyle } from '../components/WordsPullUpMultiStyle';
import { useI18n } from '../lib/i18n';
import { PRIMARY } from '../lib/motion';

/** "Our story": who built the project. */
export function About() {
  const { t, lang } = useI18n();

  return (
    <section id="about" className="bg-black px-4 py-16 sm:px-6 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl rounded-2xl bg-[#101010] px-6 py-16 text-center sm:px-10 sm:py-20 md:rounded-[2rem] md:px-16 md:py-28">
        <p className="mb-6 text-[10px] uppercase tracking-[0.2em] text-primary sm:mb-8 sm:text-xs">{t.about.label}</p>

        {/* key: replay the pull-up animation when the language changes */}
        <WordsPullUpMultiStyle
          key={lang}
          className="mx-auto max-w-3xl text-3xl leading-[0.95] sm:text-4xl sm:leading-[0.9] md:text-5xl lg:text-6xl xl:text-7xl"
          segments={[
            { text: t.about.intro, className: 'font-normal', style: { color: PRIMARY } },
            { text: t.about.role, className: 'italic font-serif', style: { color: PRIMARY } },
            { text: t.about.experience, className: 'font-normal', style: { color: PRIMARY } },
          ]}
        />

        <ScrollRevealText
          className="mx-auto mt-10 max-w-2xl text-xs leading-relaxed text-[#DEDBC8] sm:mt-14 sm:text-sm md:text-base"
          text={t.about.body}
        />
      </div>
    </section>
  );
}
