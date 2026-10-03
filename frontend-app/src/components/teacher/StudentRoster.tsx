import { MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { SchoolStudent } from '../../services/teacherService';
import type { ReviewSummary } from '../../services/reviewProgressApi';
import { Avatar, Chip, ProgressBar, StatusBadge } from './parts';

export type RosterStudent = SchoolStudent;

type Props = {
  students: RosterStudent[];
  /** Show the grade column (directory across classes). Otherwise shows birth year. */
  showGrade?: boolean;
  onFeedback: (student: RosterStudent) => void;
  /** Review-game progress per student id (class view); the Memory column shows when given. */
  memory?: Record<string, ReviewSummary>;
};

const ACTION =
  'inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40';

/** Table on md+, stacked cards below, so there is never horizontal page scroll. */
/** "4/15 places · 3/16 facts" from Memory Trip and Memory Quiz. */
function MemoryCell({ name, m }: { name: string; m: ReviewSummary | undefined }) {
  const { t } = useTranslation('teacher');
  if (!m || m.placesLearned + m.thingsLearned === 0) return <span className="text-sm text-muted">{t('roster.memoryNone')}</span>;
  return (
    <span
      className="text-sm text-ink"
      aria-label={t('roster.memoryLabel', { name, remembered: m.placesRemembered, places: m.placesLearned, mastered: m.thingsMastered, things: m.thingsLearned })}
    >
      <span className="font-semibold">{t('roster.memoryPlaces', { remembered: m.placesRemembered, learned: m.placesLearned })}</span>
      <span className="text-muted"> · </span>
      <span className="font-semibold">{t('roster.memoryFacts', { mastered: m.thingsMastered, learned: m.thingsLearned })}</span>
    </span>
  );
}

export default function StudentRoster({ students, showGrade = false, onFeedback, memory }: Props) {
  const { t } = useTranslation('teacher');
  const dash = t('common.none');

  const extraHeader = showGrade ? t('roster.grade') : t('roster.birthYear');
  const extraValue = (s: RosterStudent) =>
    showGrade ? (s.grade ? t('common.grade', { grade: s.grade }) : dash) : s.birthYear ? String(s.birthYear) : dash;

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-surface text-xs font-bold uppercase tracking-wide text-muted">
            <tr>
              <th scope="col" className="px-6 py-3.5">{t('roster.name')}</th>
              <th scope="col" className="px-4 py-3.5">{extraHeader}</th>
              <th scope="col" className="px-4 py-3.5">{t('roster.progress')}</th>
              {memory && <th scope="col" className="px-4 py-3.5">{t('roster.memory')}</th>}
              <th scope="col" className="px-4 py-3.5">{t('roster.status')}</th>
              <th scope="col" className="px-4 py-3.5">{t('roster.activity')}</th>
              <th scope="col" className="px-6 py-3.5 text-right">{t('roster.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id} className="transition hover:bg-surface/60">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.fullName} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">{s.fullName}</p>
                      <p className="truncate text-xs text-muted">{s.username || dash}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-ink">{showGrade && s.grade ? <Chip>{extraValue(s)}</Chip> : extraValue(s)}</td>
                <td className="w-56 px-4 py-4">
                  <ProgressBar value={s.progress ?? 0} label={t('roster.progressOf', { name: s.fullName })} />
                </td>
                {memory && <td className="px-4 py-4"><MemoryCell name={s.fullName} m={memory[s.id]} /></td>}
                <td className="px-4 py-4"><StatusBadge status={s.status} /></td>
                <td className="px-4 py-4 text-sm text-muted">{s.recentActivity || t('common.noActivity')}</td>
                <td className="px-6 py-4 text-right">
                  <button type="button" className={ACTION} onClick={() => onFeedback(s)} aria-label={t('roster.feedbackFor', { name: s.fullName })}>
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    {t('roster.feedback')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {students.map((s) => (
          <li key={s.id} className="space-y-3 px-4 py-4">
            <div className="flex items-center gap-3">
              <Avatar name={s.fullName} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-ink">{s.fullName}</p>
                <p className="truncate text-xs text-muted">{s.username || dash}</p>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <ProgressBar value={s.progress ?? 0} label={t('roster.progressOf', { name: s.fullName })} />
            {memory && (
              <p className="text-sm text-muted">
                {t('roster.memory')}: <MemoryCell name={s.fullName} m={memory[s.id]} />
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>
                {extraHeader}: <span className="font-semibold text-ink">{extraValue(s)}</span>
              </span>
              <span>{s.recentActivity || t('common.noActivity')}</span>
            </div>
            <button type="button" className={`${ACTION} -ml-3`} onClick={() => onFeedback(s)} aria-label={t('roster.feedbackFor', { name: s.fullName })}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              {t('roster.feedback')}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
