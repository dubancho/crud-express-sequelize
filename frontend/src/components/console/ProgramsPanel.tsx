import { AnimatePresence, motion } from 'framer-motion';
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Program } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { EASE_OUT_EXPO, PRIMARY } from '../../lib/motion';
import { Accent } from '../Rich';
import { useStudio, type ConsoleTarget } from '../../lib/studio';
import { IconButton, PillButton } from '../ui';
import { ConfirmDelete } from './ConfirmDelete';
import { ProgramForm } from './ProgramForm';

type View = { view: 'list' } | { view: 'new' } | { view: 'edit'; program: Program };

function initialView(target: ConsoleTarget): View {
  if (target.tab !== 'programs') return { view: 'list' };
  return target.view === 'edit' ? { view: 'edit', program: target.program } : { view: target.view };
}

/** Programs CRUD: list (read), new (create), edit (update), delete. */
export function ProgramsPanel({ target }: { target: ConsoleTarget }) {
  const { programs, deleteProgram } = useStudio();
  const { t } = useI18n();
  const [state, setState] = useState<View>(() => initialView(target));
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => setState(initialView(target)), [target]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  if (state.view !== 'list') {
    const editing = state.view === 'edit' ? state.program : undefined;
    return (
      <div>
        <h3 className="mb-6 text-xl" style={{ color: PRIMARY }}>
          {editing ? (
            <>
              {t.programs.editTitle} <span className="font-serif italic">{editing.title}</span>
            </>
          ) : (
            <Accent value={t.programs.newTitle} />
          )}
        </h3>
        <ProgramForm
          program={editing}
          onCancel={() => setState({ view: 'list' })}
          onDone={(saved, created) => {
            setState({ view: 'list' });
            setNotice(created ? t.programs.created(saved.title) : t.programs.updated(saved.title));
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-400">
          {t.programs.count(programs.length)}
        </p>
        <PillButton icon={Plus} onClick={() => setState({ view: 'new' })}>
          {t.programs.newProgram}
        </PillButton>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.p
            role="status"
            className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {notice}
          </motion.p>
        )}
      </AnimatePresence>

      {programs.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center text-sm text-gray-500">
          {t.programs.empty}
        </p>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {programs.map((program) => (
              <motion.li
                key={program.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="overflow-hidden rounded-2xl bg-[#212121] p-4"
              >
                {confirmId === program.id ? (
                  <ConfirmDelete
                    label={program.title}
                    onCancel={() => setConfirmId(null)}
                    onConfirm={async () => {
                      await deleteProgram(program.id);
                      setConfirmId(null);
                      setNotice(t.programs.deleted(program.title));
                    }}
                  />
                ) : (
                  <div className="flex items-center gap-4">
                    {program.iconUrl ? (
                      <img src={program.iconUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-black/40 text-gray-500">
                        <ImageOff className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate" style={{ color: PRIMARY }}>
                        {program.title} <span className="align-top text-xs text-gray-500">({program.number})</span>
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {t.programs.items(program.items.length)} · {program.items.join(' · ')}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <IconButton label={t.features.edit(program.title)} icon={Pencil} onClick={() => setState({ view: 'edit', program })} />
                      <IconButton label={t.features.remove(program.title)} icon={Trash2} tone="danger" onClick={() => setConfirmId(program.id)} />
                    </div>
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
