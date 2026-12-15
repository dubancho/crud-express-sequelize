import { LogOut } from 'lucide-react';
import { CARD_VIDEO } from '../../lib/media';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { Accent } from '../Rich';
import { useStudio } from '../../lib/studio';
import { GhostButton, Modal } from '../ui';
import { InquiriesPanel } from './InquiriesPanel';
import { LoginPanel } from './LoginPanel';
import { ProgramsPanel } from './ProgramsPanel';

/** "Join the CRUD": the studio console where the admin creates, edits and deletes. */
export function CrudConsole() {
  const { consoleTarget, closeConsole, openConsole, isAdmin, adminEmail, logout, programs, presentation } = useStudio();
  const { t } = useI18n();
  const tab = consoleTarget?.tab ?? 'programs';

  const tabButton = (value: 'programs' | 'inquiries', label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === value}
      onClick={() => openConsole(value === 'programs' ? { tab: 'programs', view: 'list' } : { tab: 'inquiries' })}
      className={`rounded-full px-4 py-2 text-xs transition-colors sm:text-sm ${
        tab === value ? 'bg-primary text-black' : 'text-gray-400 hover:text-primary'
      }`}
    >
      {label}
    </button>
  );

  return (
    <Modal open={!!consoleTarget} onClose={closeConsole} labelledBy="crud-title" className="max-w-4xl">
      <div className="flex max-h-[90vh] flex-col">
        {/* Header: the studio's video under the same noise + gradient treatment as the hero */}
        <header className="relative h-36 shrink-0 overflow-hidden rounded-t-2xl sm:h-44 md:rounded-t-[2rem]">
          <video className="absolute inset-0 h-full w-full object-cover" src={CARD_VIDEO} autoPlay loop muted playsInline aria-hidden />
          <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-black/30 to-[#101010]" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 px-6 pb-4 sm:px-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">{t.console.eyebrow}</p>
              <h2 id="crud-title" className="mt-2 text-3xl leading-none tracking-tight sm:text-5xl" style={{ color: PRIMARY }}>
                <Accent value={t.console.title} />
              </h2>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-3">
                {adminEmail && <span className="hidden text-xs text-primary/70 sm:inline">{adminEmail}</span>}
                {/* In presentation mode there is no login to go back to */}
                {presentation !== 'on' && (
                  <GhostButton onClick={() => logout()} className="bg-black/40 backdrop-blur">
                    <LogOut className="h-3.5 w-3.5" /> {t.console.signOut}
                  </GhostButton>
                )}
              </div>
            )}
          </div>
        </header>

        {isAdmin && (
          <nav role="tablist" aria-label={t.console.resources} className="flex gap-1 px-6 pt-4 sm:px-8">
            {tabButton('programs', t.console.programsTab(programs.length))}
            {tabButton('inquiries', t.console.inquiriesTab)}
          </nav>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-6 sm:px-8">
          {!isAdmin && presentation !== 'off' ? (
            <p className="py-12 text-center text-sm text-gray-500">{t.inquiries.loading}</p>
          ) : !isAdmin ? (
            <LoginPanel />
          ) : tab === 'programs' ? (
            <ProgramsPanel target={consoleTarget!} />
          ) : (
            <InquiriesPanel />
          )}
        </div>
      </div>
    </Modal>
  );
}
