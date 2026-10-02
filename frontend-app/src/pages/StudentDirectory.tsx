import { AlertTriangle, BookOpen, CheckCircle2, Clock, Users } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FeedbackModal from '../components/teacher/FeedbackModal';
import Pagination from '../components/teacher/Pagination';
import { SearchBox } from '../components/teacher/parts';
import StudentRoster, { type RosterStudent } from '../components/teacher/StudentRoster';
import { normalizeStatus } from '../components/teacher/utils';
import { useFormatters } from '../components/teacher/useFormatters';
import { useLoad } from '../components/teacher/useLoad';
import { Card, PageHeader, StatCard } from '../components/ui/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import Button from '../components/ui/Button';
import TeacherShell from '../layouts/TeacherShell';
import { teacherService } from '../services/teacherService';

const PAGE_SIZE = 20;

const StudentDirectory = () => {
  const { t } = useTranslation('teacher');
  const f = useFormatters();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [feedbackFor, setFeedbackFor] = useState<RosterStudent | null>(null);

  const load = useCallback(async () => {
    const classes = await teacherService.getClasses();
    // One request per class, all in flight at once; a failing class does not hide the others.
    const results = await Promise.allSettled(
      classes.map((cls) =>
        teacherService.getStudentsInClass(cls.id).then((list): RosterStudent[] => list.map((s) => ({ ...s, grade: cls.grade }))),
      ),
    );
    const failed = results.filter((r) => r.status === 'rejected').length;
    if (classes.length > 0 && failed === classes.length) throw new Error('all class requests failed');
    const seen = new Set<string>();
    const students = results
      .filter((r): r is PromiseFulfilledResult<RosterStudent[]> => r.status === 'fulfilled')
      .flatMap((r) => r.value)
      .filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
    return { students, failed };
  }, []);

  const { data, loading, error, reload } = useLoad(load);
  const students = useMemo(() => data?.students ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => (s.fullName ?? '').toLowerCase().includes(q) || (s.username ?? '').toLowerCase().includes(q));
  }, [students, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const title = t('directory.title');

  if (loading) {
    return (
      <TeacherShell title={title}>
        <LoadingState label={t('directory.loading')} />
      </TeacherShell>
    );
  }
  if (error || !data) {
    return (
      <TeacherShell title={title}>
        <ErrorState message={t('directory.error')} onRetry={reload} />
      </TeacherShell>
    );
  }

  const count = (key: 'active' | 'pending') => students.filter((s) => normalizeStatus(s.status) === key).length;
  const grades = new Set(students.map((s) => s.grade)).size;

  return (
    <TeacherShell title={title}>
      <PageHeader title={title} subtitle={t('directory.subtitle')} />

      {data.failed > 0 && (
        <div role="alert" className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t('directory.partialError', { count: data.failed })}
          </p>
          <Button variant="secondary" onClick={reload}>
            {t('actions.retry')}
          </Button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard tone="brand" icon={<Users />} label={t('directory.stats.total')} value={f.number(students.length)} />
        <StatCard tone="lime" icon={<CheckCircle2 />} label={t('directory.stats.active')} value={f.number(count('active'))} />
        <StatCard tone="pink" icon={<Clock />} label={t('directory.stats.pending')} value={f.number(count('pending'))} />
        <StatCard tone="sky" icon={<BookOpen />} label={t('directory.stats.grades')} value={f.number(grades)} />
      </div>

      <Card className="overflow-hidden !p-0 sm:!p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
            <Users className="h-5 w-5 text-brand" aria-hidden="true" />
            {t('directory.roster')}
          </h2>
          <SearchBox
            className="w-full sm:w-80"
            label={t('directory.searchLabel')}
            placeholder={t('directory.searchPlaceholder')}
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
        </div>

        {students.length === 0 ? (
          <div className="p-6">
            <EmptyState title={t('directory.emptyTitle')} description={t('directory.emptyDescription')} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={t('directory.noMatchTitle')}
              description={t('directory.noMatchDescription')}
              action={
                <Button variant="secondary" onClick={() => setSearch('')}>
                  {t('actions.clearSearch')}
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <StudentRoster students={pageItems} showGrade onFeedback={setFeedbackFor} />
            <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} />
          </>
        )}
      </Card>

      {feedbackFor && (
        <FeedbackModal studentId={feedbackFor.id} studentName={feedbackFor.fullName} onClose={() => setFeedbackFor(null)} />
      )}
    </TeacherShell>
  );
};

export default StudentDirectory;
