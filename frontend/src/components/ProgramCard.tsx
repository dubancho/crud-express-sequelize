import { ArrowRight, Check, ImageOff } from 'lucide-react';
import { useState } from 'react';
import type { ProgramInput } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { PRIMARY } from '../lib/motion';

export const programCardClass = 'relative flex min-h-[380px] flex-col rounded-2xl bg-[#212121] p-5 sm:p-6 lg:min-h-0';

/** Inside of a feature card: icon, title + number, checklist, "Learn more". */
export function ProgramCardContent({ program }: { program: ProgramInput }) {
  const { t } = useI18n();
  const [broken, setBroken] = useState<string | null>(null);
  const showIcon = program.iconUrl && broken !== program.iconUrl;

  return (
    <>
      {showIcon ? (
        <img
          src={program.iconUrl}
          alt=""
          loading="lazy"
          onError={() => setBroken(program.iconUrl)}
          className="h-10 w-10 rounded-lg object-cover sm:h-12 sm:w-12"
        />
      ) : (
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-black/40 text-gray-500 sm:h-12 sm:w-12">
          <ImageOff className="h-4 w-4" />
        </span>
      )}

      <h3 className="mt-8 text-lg leading-tight sm:text-xl" style={{ color: PRIMARY }}>
        {program.title || t.card.untitled}{' '}
        <span className="align-top text-xs text-gray-500">({program.number || '00'})</span>
      </h3>

      <ul className="mt-5 space-y-3">
        {program.items.map((item, i) => (
          <li key={`${i}-${item}`} className="flex items-start gap-2.5 text-sm text-gray-400">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.25} />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>

      <a
        href={program.linkUrl ?? '#features'}
        className="group mt-auto inline-flex items-center gap-1.5 pt-8 text-sm text-primary/80 transition-colors hover:text-primary"
      >
        {t.card.learnMore}
        <ArrowRight className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </>
  );
}
