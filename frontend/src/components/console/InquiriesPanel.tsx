import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, type Inquiry, type InquiryStatus, type Page } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { EASE_OUT_EXPO, PRIMARY } from '../../lib/motion';
import { useStudio } from '../../lib/studio';
import { IconButton } from '../ui';
import { ConfirmDelete } from './ConfirmDelete';

const STATUSES: InquiryStatus[] = ['new', 'reviewed', 'accepted', 'rejected'];
const STATUS_DOT: Record<InquiryStatus, string> = {
  new: 'bg-primary',
  reviewed: 'bg-gray-400',
  accepted: 'bg-emerald-400',
  rejected: 'bg-red-400',
};


/** Inquiries sent through the public form: list (read), change status (update), delete. */
export function InquiriesPanel() {
  const { guard } = useStudio();
  const { t } = useI18n();
  const dateFormat = new Intl.DateTimeFormat(t.meta.locale, { dateStyle: 'medium', timeStyle: 'short' });
  const [filter, setFilter] = useState<InquiryStatus | undefined>();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Page<Inquiry> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setResult(await guard(() => api.listInquiries({ page, status: filter })));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.inquiries.couldNotLoad);
    }
  }, [guard, page, filter, t.inquiries.couldNotLoad]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(inquiry: Inquiry, status: InquiryStatus) {
    try {
      const updated = await guard(() => api.updateInquiry(inquiry.id, { status }));
      setResult((r) => r && { ...r, data: r.data.map((i) => (i.id === updated.id ? updated : i)) });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.inquiries.couldNotUpdate);
    }
  }

  const chip = (value: InquiryStatus | undefined, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={filter === value}
      onClick={() => {
        setFilter(value);
        setPage(1);
      }}
      className={`rounded-full px-3 py-1.5 text-xs capitalize transition-colors ${
        filter === value ? 'bg-primary text-black' : 'text-gray-400 hover:bg-white/5 hover:text-primary'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1" role="group" aria-label={t.inquiries.filter}>
          {chip(undefined, t.inquiries.all)}
          {STATUSES.map((s) => chip(s, t.inquiries.statuses[s]))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {!result ? (
        <p className="py-12 text-center text-sm text-gray-500">{t.inquiries.loading}</p>
      ) : result.data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center text-sm text-gray-500">
          {filter ? t.inquiries.emptyFiltered(t.inquiries.statuses[filter]) : t.inquiries.empty}
        </p>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {result.data.map((inquiry) => (
              <motion.li
                key={inquiry.id}
                layout
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="overflow-hidden rounded-2xl bg-[#212121] p-4"
              >
                {confirmId === inquiry.id ? (
                  <ConfirmDelete
                    label={t.inquiries.confirmLabel(inquiry.name)}
                    onCancel={() => setConfirmId(null)}
                    onConfirm={async () => {
                      await guard(() => api.deleteInquiry(inquiry.id));
                      setConfirmId(null);
                      await load();
                    }}
                  />
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <p style={{ color: PRIMARY }}>
                        {inquiry.name} <span className="text-xs capitalize text-gray-500">· {t.inquiry.disciplines[inquiry.discipline]}</span>
                      </p>
                      <p className="text-xs text-gray-500">
                        <a href={`mailto:${inquiry.email}`} className="hover:text-primary">
                          {inquiry.email}
                        </a>{' '}
                        · {dateFormat.format(new Date(inquiry.createdAt))}
                      </p>
                      <p className="mt-2 whitespace-pre-line break-words text-sm text-gray-400">{inquiry.message}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${STATUS_DOT[inquiry.status]}`} aria-hidden />
                      <select
                        aria-label={t.inquiries.statusOf(inquiry.name)}
                        value={inquiry.status}
                        onChange={(e) => changeStatus(inquiry, e.target.value as InquiryStatus)}
                        className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs capitalize text-primary outline-none focus:border-primary/60"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-[#101010]">
                            {t.inquiries.statuses[s]}
                          </option>
                        ))}
                      </select>
                      <IconButton label={t.inquiries.removeOf(inquiry.name)} icon={Trash2} tone="danger" onClick={() => setConfirmId(inquiry.id)} />
                    </div>
                  </div>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {result && result.meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-xs text-gray-400">
          <IconButton label={t.inquiries.previous} icon={ChevronLeft} disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="disabled:opacity-30" />
          {t.inquiries.page(result.meta.page, result.meta.totalPages)}
          <IconButton label={t.inquiries.next} icon={ChevronRight} disabled={page >= result.meta.totalPages} onClick={() => setPage((p) => p + 1)} className="disabled:opacity-30" />
        </div>
      )}
    </div>
  );
}
