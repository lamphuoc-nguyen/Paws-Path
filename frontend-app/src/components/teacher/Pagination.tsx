import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useFormatters } from './useFormatters';

type Props = { page: number; pageSize: number; total: number; onPage: (page: number) => void };

const BTN =
  'flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-40';

export default function Pagination({ page, pageSize, total, onPage }: Props) {
  const { t } = useTranslation('teacher');
  const f = useFormatters();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <nav
      aria-label={t('pagination.label')}
      className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-6"
    >
      <p className="text-sm text-muted" aria-live="polite">
        {t('pagination.showing', { from: f.number(from), to: f.number(to), total: f.number(total) })}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className={BTN} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t('pagination.prev')}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="min-w-[96px] text-center text-sm font-semibold text-ink">
          {t('pagination.page', { page: f.number(page), pages: f.number(pages) })}
        </span>
        <button type="button" className={BTN} disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label={t('pagination.next')}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
