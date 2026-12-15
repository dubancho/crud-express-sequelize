import { useState } from 'react';
import { ApiError, type Program, type ProgramInput } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { useStudio } from '../../lib/studio';
import { ProgramCardContent, programCardClass } from '../ProgramCard';
import { Field, fieldClass, fieldErrors, GhostButton, PillButton } from '../ui';

function nextFreeNumber(programs: Program[]): string {
  const used = new Set(programs.map((p) => p.number));
  for (let n = 1; n < 100; n++) {
    const candidate = String(n).padStart(2, '0');
    if (!used.has(candidate)) return candidate;
  }
  return '';
}

interface Props {
  program?: Program;
  onDone: (saved: Program, created: boolean) => void;
  onCancel: () => void;
}

/** Create (POST) or edit (PUT) a program, with a live preview of the card. */
export function ProgramForm({ program, onDone, onCancel }: Props) {
  const { programs, saveProgram } = useStudio();
  const { t } = useI18n();
  const f = t.programs.form;
  const [number, setNumber] = useState(program?.number ?? nextFreeNumber(programs));
  const [title, setTitle] = useState(program?.title ?? '');
  const [iconUrl, setIconUrl] = useState(program?.iconUrl ?? '');
  const [itemsText, setItemsText] = useState(program?.items.join('\n') ?? '');
  const [linkUrl, setLinkUrl] = useState(program?.linkUrl ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const draft: ProgramInput = {
    number: number.trim(),
    title: title.trim(),
    iconUrl: iconUrl.trim(),
    items: itemsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    linkUrl: linkUrl.trim() || null,
  };

  const clear = (key: string) => setErrors((e) => ({ ...e, [key]: '' }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const saved = await saveProgram(draft, program?.id);
      onDone(saved, !program);
    } catch (err) {
      if (err instanceof ApiError) {
        const byField = fieldErrors(err.details);
        if (err.status === 409) byField.number = err.message;
        setErrors(byField);
        if (!Object.keys(byField).length) setMessage(err.message);
      } else {
        setMessage(t.common.somethingWrong);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 md:grid-cols-[1fr_260px]">
      <div className="space-y-4">
        <div className="grid grid-cols-[88px_1fr] gap-3">
          <Field label={f.number} error={errors.number}>
            <input
              className={fieldClass}
              inputMode="numeric"
              maxLength={2}
              placeholder="04"
              value={number}
              onChange={(e) => {
                setNumber(e.target.value.replace(/\D/g, ''));
                clear('number');
              }}
            />
          </Field>
          <Field label={f.title} error={errors.title}>
            <input
              className={fieldClass}
              maxLength={80}
              placeholder={f.titlePlaceholder}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clear('title');
              }}
            />
          </Field>
        </div>

        <Field label={f.iconUrl} error={errors.iconUrl}>
          <input
            className={fieldClass}
            type="url"
            placeholder="https://…"
            value={iconUrl}
            onChange={(e) => {
              setIconUrl(e.target.value);
              clear('iconUrl');
            }}
          />
        </Field>

        <Field label={f.checklist} error={errors.items} hint={f.checklistHint}>
          <textarea
            className={`${fieldClass} min-h-[130px] resize-y`}
            placeholder={f.checklistPlaceholder}
            value={itemsText}
            onChange={(e) => {
              setItemsText(e.target.value);
              clear('items');
            }}
          />
        </Field>

        <Field label={f.link} error={errors.linkUrl}>
          <input
            className={fieldClass}
            type="url"
            placeholder="https://…"
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              clear('linkUrl');
            }}
          />
        </Field>

        {message && (
          <p role="alert" className="text-sm text-red-400">
            {message}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <PillButton type="submit" disabled={busy}>
            {busy ? f.saving : program ? f.save : f.create}
          </PillButton>
          <GhostButton onClick={onCancel}>{t.common.cancel}</GhostButton>
        </div>
      </div>

      <div className="hidden md:block">
        <p className="mb-2 text-xs text-gray-500">{f.preview}</p>
        <div className={`${programCardClass} pointer-events-none min-h-[380px]`} aria-hidden>
          <ProgramCardContent program={draft} />
        </div>
      </div>
    </form>
  );
}
