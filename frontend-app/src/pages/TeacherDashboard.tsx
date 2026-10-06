import { AlertTriangle, BarChart3, BookOpen, Calendar, ClipboardList, Clock, Map } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Chip } from '../components/teacher/parts';
import { classNav } from '../utils/classNav';
import { daysUntil } from '../components/teacher/utils';
import { useFormatters } from '../components/teacher/useFormatters';
import { useLoad } from '../components/teacher/useLoad';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { Card, PageHeader, StatCard } from '../components/ui/PageHeader';
import TeacherShell from '../layouts/TeacherShell';
import { teacherService, type Homework } from '../services/teacherService';

type UpcomingHomework = Homework & { className: string };

const PRIMARY_LINK =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2';
const SECONDARY_LINK =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40';

const TeacherDashboard = () => {
  const { t } = useTranslation('teacher');
  const f = useFormatters();

  const load = useCallback(async () => {
    const [profile, classes, stats] = await Promise.all([
      teacherService.getProfile(),
      teacherService.getClasses(),
      teacherService.getDashboardStats(),
    ]);
    // Upcoming homework across classes; a failing class must not break the dashboard.
    const results = await Promise.allSettled(
      classes.map((cls) =>
        teacherService.getHomeworksInClass(cls.id).then((hws) => hws.map((hw) => ({ ...hw, className: cls.name }))),
      ),
    );
    const upcoming: UpcomingHomework[] = results
      .filter((r): r is PromiseFulfilledResult<UpcomingHomework[]> => r.status === 'fulfilled')
      .flatMap((r) => r.value)
      .filter((hw) => hw.dueDate && new Date(hw.dueDate) >= new Date())
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 3);
    return { profile, classes, stats, upcoming };
  }, []);

  const { data, loading, error, reload } = useLoad(load);

  const title = t('dashboard.title');

  if (loading) {
    return (
      <TeacherShell title={title}>
        <LoadingState label={t('dashboard.loading')} />
      </TeacherShell>
    );
  }
  if (error || !data) {
    return (
      <TeacherShell title={title}>
        <ErrorState message={t('dashboard.error')} onRetry={reload} />
      </TeacherShell>
    );
  }

  const { profile, classes, stats, upcoming } = data;
  const firstName = profile.fullName?.trim().split(/\s+/).pop() || t('roles.teacher');
  const maxStudents = Math.max(...classes.map((c) => c.studentCount ?? 0), 1);

  return (
    <TeacherShell title={title}>
      <PageHeader
        title={t('dashboard.welcome', { name: firstName })}
        subtitle={t('dashboard.subtitle')}
        actions={
          <Link to="/3d-map" className={PRIMARY_LINK}>
            <Map className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.openMap')}
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          tone="pink"
          icon={<AlertTriangle />}
          label={t('dashboard.stats.attention')}
          value={stats ? f.number(stats.attentionCount) : t('common.none')}
        />
        <StatCard
          tone="brand"
          icon={<ClipboardList />}
          label={t('dashboard.stats.activeAssignments')}
          value={stats ? f.number(stats.activeAssignments) : t('common.none')}
        />
        <StatCard
          tone="lime"
          icon={<Clock />}
          label={t('dashboard.stats.hours')}
          value={stats ? t('dashboard.stats.hoursValue', { value: f.decimal(stats.avgInteractionHours) }) : t('common.none')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-ink">
              <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" />
              {t('dashboard.classes.title', { count: classes.length })}
            </h2>
            {classes.length === 0 ? (
              <EmptyState title={t('dashboard.classes.emptyTitle')} description={t('dashboard.classes.emptyDescription')} />
            ) : (
              <ul className="space-y-3">
                {classes.map((cls) => (
                  <li
                    key={cls.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-100 p-4 transition hover:border-brand/30 hover:bg-surface/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-base font-extrabold uppercase text-accent"
                      >
                        {cls.name.substring(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-ink">{cls.name}</p>
                        <p className="text-sm text-muted">
                          {t('common.students', { count: cls.studentCount ?? 0 })} · {t('common.grade', { grade: cls.grade })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:shrink-0">
                      {typeof cls.progress === 'number' && <Chip tone="lime">{f.number(cls.progress)}%</Chip>}
                      <Link
                        to="/class-management"
                        state={classNav(cls.id)}
                        aria-label={t('dashboard.classes.viewAria', { name: cls.name })}
                        className={SECONDARY_LINK}
                      >
                        {t('dashboard.classes.view')}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                <Calendar className="h-5 w-5 text-brand" aria-hidden="true" />
                {t('dashboard.deadlines.title')}
              </h2>
              <Link to="/assignments" className={SECONDARY_LINK}>
                {t('dashboard.deadlines.viewAll')}
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState title={t('dashboard.deadlines.emptyTitle')} description={t('dashboard.deadlines.emptyDescription')} />
            ) : (
              <ul className="space-y-3">
                {upcoming.map((hw) => {
                  const days = daysUntil(hw.dueDate);
                  return (
                    <li key={hw.id} className="flex items-center gap-4 rounded-2xl bg-surface p-4">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white"
                      >
                        <ClipboardList className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-ink">{hw.title}</p>
                        <p className="truncate text-sm text-muted">
                          {hw.className} · {f.date(hw.dueDate)}
                        </p>
                      </div>
                      <Chip tone={days <= 1 ? 'lime' : 'slate'}>
                        {days === 0 ? t('dashboard.deadlines.today') : t('dashboard.deadlines.daysLeft', { count: days })}
                      </Chip>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card className="self-start">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-extrabold text-ink">
            <BarChart3 className="h-5 w-5 text-brand" aria-hidden="true" />
            {t('dashboard.chart.title')}
          </h2>
          {classes.length === 0 ? (
            <p className="text-sm text-muted">{t('dashboard.classes.emptyTitle')}</p>
          ) : (
            <ul className="space-y-4">
              {classes.map((cls) => {
                const count = cls.studentCount ?? 0;
                return (
                  <li key={cls.id}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate font-semibold text-ink">{cls.name}</span>
                      <span className="shrink-0 font-bold text-ink">{f.number(count)}</span>
                    </div>
                    <div
                      role="meter"
                      aria-label={t('dashboard.chart.meterAria', { name: cls.name, count })}
                      aria-valuemin={0}
                      aria-valuemax={maxStudents}
                      aria-valuenow={count}
                      className="h-2.5 overflow-hidden rounded-full bg-slate-200"
                    >
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max((count / maxStudents) * 100, 3)}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {t('common.grade', { grade: cls.grade })} · {cls.academicYear}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </TeacherShell>
  );
};

export default TeacherDashboard;
