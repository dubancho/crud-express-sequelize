import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n';
import { LofiPlayer } from '../lib/lofi';

const STORAGE_KEY = 'prisma.music';

/**
 * Background lo-fi music with a mute button. Browsers block sound until the visitor
 * interacts, so the music begins on the first click or key press anywhere on the page,
 * unless the visitor muted it before (remembered in localStorage).
 */
export function MusicToggle() {
  const { t } = useI18n();
  const player = useRef<LofiPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === 'off');

  const getPlayer = () => (player.current ??= new LofiPlayer());

  // Autostart on the first interaction, unless the visitor muted the music before
  useEffect(() => {
    if (muted || playing) return;
    const begin = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-music-toggle]')) return; // the button handles itself
      getPlayer()
        .start()
        .then(() => setPlaying(true))
        .catch(() => undefined);
    };
    const options = { capture: true, once: true } as const;
    window.addEventListener('pointerdown', begin, options);
    window.addEventListener('keydown', begin, options);
    return () => {
      window.removeEventListener('pointerdown', begin, options);
      window.removeEventListener('keydown', begin, options);
    };
  }, [muted, playing]);

  // Pause while the tab is in the background
  useEffect(() => {
    const onVisibility = () => player.current?.setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      player.current?.stop();
    };
  }, []);

  function toggle() {
    if (playing) {
      getPlayer().stop();
      setPlaying(false);
      setMuted(true);
      localStorage.setItem(STORAGE_KEY, 'off');
    } else {
      getPlayer()
        .start()
        .then(() => setPlaying(true))
        .catch(() => undefined);
      setMuted(false);
      localStorage.setItem(STORAGE_KEY, 'on');
    }
  }

  const label = playing ? t.music.mute : t.music.play;

  return (
    <button
      type="button"
      data-music-toggle
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
      title={label}
      className="flex h-[42px] items-center gap-2 rounded-full border border-white/10 bg-black/80 px-3.5 text-xs font-bold text-primary/80 shadow-lg backdrop-blur transition-colors hover:text-primary"
    >
      {playing ? <Volume2 className="h-3.5 w-3.5" aria-hidden /> : <VolumeX className="h-3.5 w-3.5 text-primary/50" aria-hidden />}
      <span className="flex h-3 items-end gap-[2px]" aria-hidden>
        {[0.9, 0.5, 0.75, 0.4].map((h, i) => (
          <motion.span
            key={i}
            className="w-[2px] rounded-full bg-primary"
            style={{ height: '100%', originY: 1 }}
            animate={playing ? { scaleY: [h * 0.4, h, h * 0.6, h * 0.9, h * 0.4] } : { scaleY: 0.2 }}
            transition={playing ? { duration: 1.2 + i * 0.17, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
          />
        ))}
      </span>
      <span className="hidden sm:inline">{t.music.label}</span>
    </button>
  );
}
