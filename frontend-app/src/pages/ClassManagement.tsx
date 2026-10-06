import { AlertTriangle, Calendar, ClipboardList, RefreshCcw, TrendingUp, Users, Wifi, WifiOff } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import FeedbackModal from '../components/teacher/FeedbackModal';
import { Avatar, SearchBox } from '../components/teacher/parts';
import StudentRoster, { type RosterStudent } from '../components/teacher/StudentRoster';
import { reviewProgressApi, type ReviewSummary } from '../services/reviewProgressApi';
import { apiMessage, normalizeStatus } from '../components/teacher/utils';
import { useFormatters } from '../components/teacher/useFormatters';
import { useLoad } from '../components/teacher/useLoad';
import { classIdFromState, classNav } from '../utils/classNav';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Card, PageHeader, StatCard } from '../components/ui/PageHeader';
import { EmptyState, ErrorState, LoadingState, Skeleton } from '../components/ui/States';
import { useToast } from '../components/ui/Toast';
import TeacherShell from '../layouts/TeacherShell';
import { teacherService, type AttendanceSubmitRequest } from '../services/teacherService';

type AttendanceStatus = 'PRESENT' | 'ABSENT_EXCUSED' | 'ABSENT_UNEXCUSED';

const STATUS_TONE: Record<AttendanceStatus, string> = {
  PRESENT: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  ABSENT_EXCUSED: 'border-amber-300 bg-amber-50 text-amber-900',
  ABSENT_UNEXCUSED: 'border-red-300 bg-red-50 text-red-800',
};

function localDateString(d = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ─── Attendance modal ────────────────────────────────────────────────────────
function AttendanceModal({
  students,
  classId,
  onClose,
}: {
  students: RosterStudent[];
  classId: string;
  onClose: () => void;
}) {
  const { t } = useTranslation('teacher');
  const toast = useToast();
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(students.map((s) => [s.id, 'PRESENT' as AttendanceStatus])),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = localDateString();
  const f = useFormatters();

  async function submit() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const req: AttendanceSubmitRequest = {
        date: today,
        students: Object.entries(statuses).map(([studentId, status]) => ({ studentId, status })),
      };
      await teacherService.submitAttendance(classId, req);
      toast.success(t('attendance.success'));
      onClose();
    } catch (e) {
      setError(apiMessage(e, t('attendance.error')));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      title={t('attendance.title')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            {t('actions.cancel')}
          </Button>
          <Button onClick={submit} loading={submitting}>
            {t('attendance.submit')}
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted">
        {f.date(new Date())} · {t('common.students', { count: students.length })}
      </p>
      <ul className="space-y-2">
        {students.map((s) => (
          <li key={s.id} className="flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={s.fullName} size="sm" />
              <span className="truncate text-sm font-semibold text-ink">{s.fullName}</span>
            </div>
            <select
              aria-label={t('attendance.statusFor', { name: s.fullName })}
              value={statuses[s.id]}
              onChange={(e) => setStatuses((prev) => ({ ...prev, [s.id]: e.target.value as AttendanceStatus }))}
              className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${STATUS_TONE[statuses[s.id]]}`}
            >
              <option value="PRESENT">{t('attendance.present')}</option>
              <option value="ABSENT_EXCUSED">{t('attendance.excused')}</option>
              <option value="ABSENT_UNEXCUSED">{t('attendance.unexcused')}</option>
            </select>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </Modal>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
const ClassManagement = () => {
  const { t } = useTranslation('teacher');
  const f = useFormatters();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [picked, setPicked] = useState<string | null>(() => classIdFromState(location.state));
  const [search, setSearch] = useState('');
  const [showAttendance, setShowAttendance] = useState(false);
  const [feedbackFor, setFeedbackFor] = useState<RosterStudent | null>(null);
  const [sessionBusy, setSessionBusy] = useState(false);

  const classesQuery = useLoad(teacherService.getClasses);
  const classes = useMemo(() => classesQuery.data ?? [], [classesQuery.data]);
  const classId = classes.find((c) => c.id === picked)?.id ?? classes[0]?.id ?? null;
  const selectedClass = classes.find((c) => c.id === classId);

  const loadClassData = useCallback(async () => {
    if (!classId) return null;
    const [students, session, review] = await Promise.all([
      teacherService.getStudentsInClass(classId),
      teacherService.getActiveSession(classId),
      // Review-game progress is extra: the roster still loads if it fails.
      reviewProgressApi.forClass(classId).catch(() => [] as ReviewSummary[]),
    ]);
    return { students, session, memory: Object.fromEntries(review.map((r) => [r.studentId, r])) };
  }, [classId]);
  const classQuery = useLoad(loadClassData);
  const students = classQuery.data?.students ?? [];
  const activeSession = classQuery.data?.session ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = classQuery.data?.students ?? [];
    if (!q) return list;
    return list.filter((s) => s.fullName.toLowerCase().includes(q) || (s.username ?? '').toLowerCase().includes(q));
  }, [classQuery.data, search]);

  async function startSession() {
    if (!classId || sessionBusy) return;
    setSessionBusy(true);
    try {
      await teacherService.startSession(classId);
      toast.success(t('session.started'));
      // Starting also opens the 3D map + live monitoring in one step.
      navigate('/map', { state: classNav(classId) });
    } catch (e) {
      toast.error(apiMessage(e, t('session.startError')));
      setSessionBusy(false);
    }
  }

  async function endSession() {
    if (!classId || sessionBusy) return;
    setSessionBusy(true);
    try {
      await teacherService.endSession(classId);
      toast.success(t('session.ended'));
      classQuery.reload();
    } catch (e) {
      toast.error(apiMessage(e, t('session.endError')));
    } finally {
      setSessionBusy(false);
    }
  }

  const title = t('classes.title');

  if (classesQuery.loading) {
    return (
      <TeacherShell title={title}>
        <PageHeader title={title} subtitle={t('classes.subtitle')} />
        <LoadingState label={t('classes.loading')} />
      </TeacherShell>
    );
  }
  if (classesQuery.error) {
    return (
      <TeacherShell title={title}>
        <PageHeader title={title} subtitle={t('classes.subtitle')} />
        <ErrorState message={t('classes.error')} onRetry={classesQuery.reload} />
      </TeacherShell>
    );
  }

  const rosterReady = !classQuery.loading && !classQuery.error;
  const activeCount = students.filter((s) => normalizeStatus(s.status) === 'active').length;
  const attentionCount = students.filter((s) => normalizeStatus(s.status) === 'needsReview').length;
  const dash = t('common.none');

  const headerActions = activeSession ? (
    <>
      <Button variant="secondary" onClick={endSession} loading={sessionBusy}>
        {!sessionBusy && <WifiOff className="h-4 w-4" aria-hidden="true" />}
        {t('session.end')}
      </Button>
      <Button onClick={() => classId && navigate('/map', { state: classNav(classId) })} disabled={!classId}>
        <Wifi className="h-4 w-4" aria-hidden="true" />
        {t('session.liveMonitoring')}
      </Button>
    </>
  ) : (
    <Button onClick={startSession} loading={sessionBusy} disabled={!classId || !rosterReady}>
      {!sessionBusy && <Wifi className="h-4 w-4" aria-hidden="true" />}
      {t('session.startAndView')}
    </Button>
  );

  return (
    <TeacherShell title={title}>
      <PageHeader title={title} subtitle={t('classes.subtitle')} actions={classes.length > 0 ? headerActions : undefined} />

      {classes.length === 0 ? (
        <EmptyState title={t('classes.emptyTitle')} description={t('classes.emptyDescription')} />
      ) : (
        <>
          {activeSession && (
            <div role="status" className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-emerald-900">
              <span className="relative flex h-3 w-3" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-600" />
              </span>
              <p className="text-sm font-bold">{t('session.inProgress')}</p>
              <p className="text-sm sm:ml-auto">
                {t('session.startedAt', { time: f.time(activeSession.startedAt) })}
              </p>
            </div>
          )}

          {/* Class selector */}
          <div role="group" aria-label={t('classes.selectLabel')} className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {classes.map((cls) => {
              const active = cls.id === classId;
              return (
                <button
                  key={cls.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPicked(cls.id);
                    setSearch('');
                    // Kept in history state, not the URL, so a reload stays on this class
                    navigate(location.pathname, { replace: true, state: classNav(cls.id) });
                  }}
                  className={`min-h-[44px] rounded-2xl border-2 p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 ${
                    active ? 'border-brand bg-white shadow-md' : 'border-transparent bg-white/70 hover:bg-white'
                  }`}
                >
                  <span className={`block truncate text-base font-extrabold ${active ? 'text-brand' : 'text-ink'}`}>{cls.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {cls.studentCount != null ? t('common.students', { count: cls.studentCount }) : dash} ·{' '}
                    {t('common.grade', { grade: cls.grade })}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard tone="brand" icon={<TrendingUp />} label={t('classes.stats.total')} value={rosterReady ? f.number(students.length) : dash} />
            <StatCard tone="lime" icon={<ClipboardList />} label={t('classes.stats.active')} value={rosterReady ? f.number(activeCount) : dash} />
            <StatCard tone="pink" icon={<AlertTriangle />} label={t('classes.stats.attention')} value={rosterReady ? f.number(attentionCount) : dash} />
          </div>

          <Card className="overflow-hidden !p-0 sm:!p-0">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
                <Users className="h-5 w-5 text-brand" aria-hidden="true" />
                {t('classes.roster', { name: selectedClass?.name ?? '' })}
                {rosterReady && (
                  <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-bold text-brand">
                    {f.number(filtered.length)}/{f.number(students.length)}
                  </span>
                )}
              </h2>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchBox
                  className="w-full sm:w-64"
                  label={t('classes.searchLabel')}
                  placeholder={t('classes.searchPlaceholder')}
                  value={search}
                  onChange={setSearch}
                />
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={classQuery.reload} loading={classQuery.loading} className="flex-1 sm:flex-none">
                    {!classQuery.loading && <RefreshCcw className="h-4 w-4" aria-hidden="true" />}
                    {t('actions.refresh')}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setShowAttendance(true)}
                    disabled={!rosterReady || students.length === 0}
                    className="flex-1 sm:flex-none"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {t('attendance.open')}
                  </Button>
                </div>
              </div>
            </div>

            {classQuery.loading ? (
              <div className="space-y-3 p-6" aria-busy="true">
                <p className="sr-only" role="status">{t('classes.loadingStudents')}</p>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : classQuery.error ? (
              <div className="p-6">
                <ErrorState message={t('classes.studentsError')} onRetry={classQuery.reload} />
              </div>
            ) : students.length === 0 ? (
              <div className="p-6">
                <EmptyState title={t('classes.noStudentsTitle')} description={t('classes.noStudentsDescription')} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title={t('classes.noMatchTitle')}
                  description={t('classes.noMatchDescription', { query: search })}
                  action={
                    <Button variant="secondary" onClick={() => setSearch('')}>
                      {t('actions.clearSearch')}
                    </Button>
                  }
                />
              </div>
            ) : (
              <StudentRoster students={filtered} onFeedback={setFeedbackFor} memory={classQuery.data?.memory} />
            )}
          </Card>
        </>
      )}

      {showAttendance && classId && (
        <AttendanceModal students={students} classId={classId} onClose={() => setShowAttendance(false)} />
      )}
      {feedbackFor && (
        <FeedbackModal studentId={feedbackFor.id} studentName={feedbackFor.fullName} onClose={() => setFeedbackFor(null)} />
      )}
    </TeacherShell>
  );
};

export default ClassManagement;
