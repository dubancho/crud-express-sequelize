import { useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { GhostButton } from '../ui';

/** Inline "are you sure?" bar used before every DELETE. */
export function ConfirmDelete({
  label,
  onConfirm,
  onCancel,
}: {
  label: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div role="alertdialog" aria-label={`${t.confirmDelete.before}${label}${t.confirmDelete.after}`} className="flex flex-wrap items-center gap-3">
      <p className="mr-auto text-sm text-gray-300">
        {t.confirmDelete.before}
        <span className="text-primary">{label}</span>
        {t.confirmDelete.after}
        {error && <span className="block text-xs text-red-400">{error}</span>}
      </p>
      <GhostButton
        tone="danger"
        data-autofocus
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } catch (err) {
            setError(err instanceof Error ? err.message : t.common.couldNotDelete);
            setBusy(false);
          }
        }}
      >
        {busy ? t.common.deleting : t.common.delete}
      </GhostButton>
      <GhostButton onClick={onCancel} disabled={busy}>
        {t.common.cancel}
      </GhostButton>
    </div>
  );
}
