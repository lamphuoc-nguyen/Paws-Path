import { BookOpen, CalendarDays, CheckCircle2, ClipboardList, Download, Layers, Lock, Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import Pagination from '../components/teacher/Pagination';
import { Chip, SearchBox } from '../components/teacher/parts';
import { apiMessage, daysUntil } from '../components/teacher/utils';
import { useFormatters } from '../components/teacher/useFormatters';
import { useLoad } from '../components/teacher/useLoad';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import Modal from '../components/ui/Modal';
import { Card, PageHeader, StatCard } from '../components/ui/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { useToast } from '../components/ui/Toast';
import TeacherShell from '../layouts/TeacherShell';
import { teacherService, type Homework, type SchoolClass } from '../services/teacherService';

type AssignmentRow = Homework & { className: string; classGrade: string };
type StatusFilter = 'all' | 'active' | 'closed';
type FormState = { classId: string; title: string; type: Homework['type']; dueDate: string; description: string };
type FormErrors = Partial<Record<'classId' | 'title' | 'dueDate', string>>;

const PAGE_SIZE = 10;
const FILTERS: StatusFilter[] = ['all', 'active', 'closed'];

const isClosed = (hw: Homework) => !!hw.dueDate && new Date(hw.dueDate) < new Date();

const Assignments = () => {
  const { t } = useTranslation('teacher');
  const f = useFormatters();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [created, setCreated] = useState<AssignmentRow[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>({ classId: '', title: '', type: 'QUIZ', dueDate: '', description: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const classes: SchoolClass[] = await teacherService.getClasses();
    const results = await Promise.allSettled(
      classes.map((cls) =>
        teacherService
          .getHomeworksInClass(cls.id)
          .then((hws) => hws.map((hw) => ({ ...hw, className: cls.name, classGrade: cls.grade }))),
      ),
    );
    const failed = results.filter((r) => r.status === 'rejected').length;
    if (classes.length > 0 && failed === classes.length) throw new Error('all homework requests failed');
    const rows = results
      .filter((r): r is PromiseFulfilledResult<AssignmentRow[]> => r.status === 'fulfilled')
      .flatMap((r) => r.value);
    return { classes, rows, failed };
  }, []);
  const { data, loading, error, reload } = useLoad(load);

  const all = useMemo(
    () =>
      [...(data?.rows ?? []), ...created].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [data, created],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter((a) => {
      if (filter === 'active' && isClosed(a)) return false;
      if (filter === 'closed' && !isClosed(a)) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.className.toLowerCase().includes(q) ||
        t(`assignments.types.${a.type}`).toLowerCase().includes(q)
      );
    });
  }, [all, filter, search, t]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openCreate() {
    setForm((prev) => ({ ...prev, classId: prev.classId || data?.classes[0]?.id || '' }));
    setErrors({});
    setSubmitError(null);
    setModalOpen(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next: FormErrors = {};
    if (!form.classId) next.classId = t('assignments.form.errors.class');
    if (!form.title.trim()) next.title = t('assignments.form.errors.title');
    if (!form.dueDate || Number.isNaN(new Date(form.dueDate).getTime())) next.dueDate = t('assignments.form.errors.dueDate');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const hw = await teacherService.createHomework(form.classId, {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        type: form.type,
        dueDate: new Date(form.dueDate).toISOString(),
      });
      const cls = data?.classes.find((c) => c.id === form.classId);
      setCreated((prev) => [...prev, { ...hw, className: cls?.name ?? '', classGrade: cls?.grade ?? '' }]);
      setForm((prev) => ({ ...prev, title: '', description: '', type: 'QUIZ', dueDate: '' }));
      setModalOpen(false);
      toast.success(t('assignments.form.success'));
    } catch (err) {
      setSubmitError(apiMessage(err, t('assignments.form.errors.submit')));
    } finally {
      setSubmitting(false);
    }
  }

  function exportCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const header = [
      t('assignments.csv.title'),
      t('assignments.csv.class'),
      t('assignments.csv.type'),
      t('assignments.csv.dueDate'),
      t('assignments.csv.status'),
    ];
    const lines = filtered.map((a) =>
      [
        a.title,
        a.className,
        t(`assignments.types.${a.type}`),
        f.dateTime(a.dueDate),
        t(`assignments.status.${isClosed(a) ? 'closed' : 'active'}`),
      ]
        .map(esc)
        .join(','),
    );
    const blob = new Blob(['﻿' + [header.map(esc).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'assignments.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const title = t('assignments.title');

  if (loading) {
    return (
      <TeacherShell title={title}>
        <PageHeader title={title} subtitle={t('assignments.subtitle')} />
        <LoadingState label={t('assignments.loading')} />
      </TeacherShell>
    );
  }
  if (error || !data) {
    return (
      <TeacherShell title={title}>
        <PageHeader title={title} subtitle={t('assignments.subtitle')} />
        <ErrorState message={t('assignments.error')} onRetry={reload} />
      </TeacherShell>
    );
  }

  const classes = data.classes;
  const activeCount = all.filter((a) => !isClosed(a)).length;
  const typeCount = new Set(all.map((a) => a.type)).size;

  return (
    <TeacherShell title={title}>
      <PageHeader
        title={title}
        subtitle={t('assignments.subtitle')}
        actions={
          <Button onClick={openCreate} disabled={classes.length === 0}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('assignments.create')}
          </Button>
        }
      />

      {data.failed > 0 && (
        <div role="alert" className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold">{t('assignments.partialError', { count: data.failed })}</p>
          <Button variant="secondary" onClick={reload}>
            {t('actions.retry')}
          </Button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard tone="brand" icon={<ClipboardList />} label={t('assignments.stats.total')} value={f.number(all.length)} />
        <StatCard tone="lime" icon={<CheckCircle2 />} label={t('assignments.stats.active')} value={f.number(activeCount)} />
        <StatCard tone="sky" icon={<Lock />} label={t('assignments.stats.closed')} value={f.number(all.length - activeCount)} />
        <StatCard tone="pink" icon={<Layers />} label={t('assignments.stats.types')} value={f.number(typeCount)} />
      </div>

      <Card className="overflow-hidden !p-0 sm:!p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={t('assignments.filterLabel')} className="flex flex-wrap gap-2">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => {
                  setFilter(key);
                  setPage(1);
                }}
                className={`min-h-[44px] rounded-xl px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                  filter === key ? 'bg-ink text-white' : 'bg-surface text-ink hover:bg-brand/10'
                }`}
              >
                {t(`assignments.filters.${key}`)}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBox
              className="w-full sm:w-72"
              label={t('assignments.searchLabel')}
              placeholder={t('assignments.searchPlaceholder')}
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
            />
            <Button variant="secondary" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('assignments.export')}
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={all.length === 0 ? t('assignments.emptyTitle') : t('assignments.noMatchTitle')}
              description={all.length === 0 ? t('assignments.emptyDescription') : t('assignments.noMatchDescription')}
              action={
                all.length === 0 ? (
                  classes.length > 0 ? (
                    <Button onClick={openCreate}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {t('assignments.create')}
                    </Button>
                  ) : undefined
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch('');
                      setFilter('all');
                    }}
                  >
                    {t('actions.clearFilters')}
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <ul className="divide-y divide-slate-100">
              {pageItems.map((a) => {
                const closed = isClosed(a);
                const days = daysUntil(a.dueDate);
                return (
                  <li key={a.id} className="grid gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] lg:items-center">
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-ink">{a.title}</p>
                      {a.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{a.description}</p>}
                      <div className="mt-2">
                        <Chip tone="slate">{t(`assignments.types.${a.type}`)}</Chip>
                      </div>
                    </div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <BookOpen className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                      <span className="sr-only">{t('assignments.class')}: </span>
                      <span className="truncate">{a.className || t('common.none')}</span>
                    </p>
                    <p className="flex items-start gap-2 text-sm text-ink">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                      <span>
                        <span className="sr-only">{t('assignments.due')}: </span>
                        <span className="font-semibold">{f.dateTime(a.dueDate)}</span>
                        {!closed && (
                          <span className="block text-muted">
                            {days <= 0 ? t('assignments.dueToday') : t('assignments.daysLeft', { count: days })}
                          </span>
                        )}
                      </span>
                    </p>
                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        closed ? 'bg-slate-100 text-slate-700' : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {closed ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      {t(`assignments.status.${closed ? 'closed' : 'active'}`)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} />
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        title={t('assignments.form.title')}
        onClose={() => !submitting && setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              {t('actions.cancel')}
            </Button>
            <Button type="submit" form="assignment-form" loading={submitting}>
              {t('assignments.form.submit')}
            </Button>
          </>
        }
      >
        <form id="assignment-form" onSubmit={submit} noValidate className="space-y-4">
          <Field
            as="select"
            label={t('assignments.form.class')}
            value={form.classId}
            error={errors.classId}
            required
            onChange={(e) => setForm({ ...form, classId: e.target.value })}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Field>
          <Field
            label={t('assignments.form.name')}
            placeholder={t('assignments.form.namePlaceholder')}
            value={form.title}
            error={errors.title}
            required
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Field
            as="select"
            label={t('assignments.form.type')}
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as Homework['type'] })}
          >
            <option value="QUIZ">{t('assignments.types.QUIZ')}</option>
            <option value="EXPLORE">{t('assignments.types.EXPLORE')}</option>
          </Field>
          <Field
            type="datetime-local"
            label={t('assignments.form.dueDate')}
            value={form.dueDate}
            error={errors.dueDate}
            required
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <Field
            as="textarea"
            rows={3}
            label={t('assignments.form.description')}
            hint={t('assignments.form.optional')}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {submitError && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {submitError}
            </p>
          )}
        </form>
      </Modal>
    </TeacherShell>
  );
};

export default Assignments;
