import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { WordsPullUp } from '../components/WordsPullUp';
import { useI18n } from '../lib/i18n';
import { HERO_VIDEO } from '../lib/media';
import { EASE_OUT_EXPO, PRIMARY } from '../lib/motion';


const NAV_ITEMS = [
  { key: 'story', href: '#about' },
  { key: 'stack', href: '#stack' },
  { key: 'api', href: '#api' },
  { key: 'demo', href: '#playground' },
] as const;

export function Hero({ onJoin }: { onJoin: () => void }) {
  const { t } = useI18n();
  return (
    <section className="h-screen p-4 md:p-6">
      <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem]">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={HERO_VIDEO}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden
        />
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />

        {/* Navbar: black pill hanging from the top edge */}
        <nav className="absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-b-2xl bg-black px-4 py-2 md:rounded-b-3xl md:px-8">
          <ul className="flex items-center gap-3 whitespace-nowrap text-[10px] sm:gap-6 sm:text-xs md:gap-12 md:text-sm lg:gap-14">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <a
                  href={item.href}
                  className="transition-colors duration-200"
                  style={{ color: 'rgba(225, 224, 204, 0.8)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = PRIMARY)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(225, 224, 204, 0.8)')}
                >
                  {t.nav[item.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom-aligned content */}
        <div className="absolute bottom-0 left-0 right-0 grid grid-cols-12 items-end gap-4 px-4 pb-4 sm:px-6 sm:pb-6 md:px-8 md:pb-8">
          <div className="col-span-12 lg:col-span-8">
            <WordsPullUp
              text="CRUD"
              showAsterisk
              className="text-[22vw] font-medium leading-[0.85] tracking-[-0.06em] sm:text-[17vw] md:text-[14vw] lg:text-[11vw] xl:text-[10vw]"
              style={{ color: PRIMARY }}
            />
          </div>

          <div className="col-span-12 flex flex-col items-start gap-4 pb-2 sm:gap-6 lg:col-span-4 lg:pb-[2vw]">
            <motion.p
              className="max-w-md text-xs text-primary/70 sm:text-sm md:text-base"
              style={{ lineHeight: 1.2 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5, ease: EASE_OUT_EXPO }}
            >
              {t.hero.description}
            </motion.p>

            <motion.button
              type="button"
              onClick={onJoin}
              className="group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 text-sm font-medium text-black transition-all duration-300 hover:gap-3 sm:text-base"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.7, ease: EASE_OUT_EXPO }}
            >
              {t.hero.cta}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform duration-300 group-hover:scale-110 sm:h-10 sm:w-10">
                <ArrowRight className="h-4 w-4" style={{ color: PRIMARY }} />
              </span>
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
