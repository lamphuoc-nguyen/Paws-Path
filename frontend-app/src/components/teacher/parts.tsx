import { AlertTriangle, CheckCircle2, Clock, Minus, Search, UserX } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { initials, normalizeStatus } from './utils';
import type { StudentStatusKey } from './utils';

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-14 w-14 text-lg' };
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-400 font-extrabold text-white ${sizes[size]}`}
    >
      {initials(name)}
    </span>
  );
}

export function ProgressBar({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2.5 min-w-[64px] flex-1 overflow-hidden rounded-full bg-slate-200"
      >
        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
      <span aria-hidden="true" className="w-10 text-right text-sm font-bold text-ink">
        {pct}%
      </span>
    </div>
  );
}

const STATUS_STYLE: Record<StudentStatusKey, { cls: string; Icon: typeof CheckCircle2 }> = {
  active: { cls: 'bg-emerald-100 text-emerald-900', Icon: CheckCircle2 },
  pending: { cls: 'bg-amber-100 text-amber-900', Icon: Clock },
  needsReview: { cls: 'bg-red-100 text-red-800', Icon: AlertTriangle },
  inactive: { cls: 'bg-slate-100 text-slate-700', Icon: UserX },
  other: { cls: 'bg-slate-100 text-slate-700', Icon: Minus },
};

export function StatusBadge({ status }: { status?: string | null }) {
  const { t } = useTranslation('teacher');
  const key = normalizeStatus(status);
  const { cls, Icon } = STATUS_STYLE[key];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {key === 'other' ? status : t(`status.${key}`)}
    </span>
  );
}

export function Chip({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'lime' | 'slate' }) {
  const tones = {
    brand: 'bg-brand/10 text-brand',
    lime: 'bg-accent/50 text-ink',
    slate: 'bg-slate-100 text-slate-700',
  };
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

/** Search input with a visually hidden label and a leading icon. */
export function SearchBox({
  label,
  placeholder,
  value,
  onChange,
  className = '',
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-3.5 text-base text-ink placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      />
    </div>
  );
}
