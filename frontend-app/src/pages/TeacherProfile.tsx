import { Bell, CheckCircle2, Clock, Lock, Shield, User } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Avatar, Chip } from '../components/teacher/parts';
import { useLoad } from '../components/teacher/useLoad';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import { Card, PageHeader } from '../components/ui/PageHeader';
import { ErrorState, LoadingState } from '../components/ui/States';
import TeacherShell from '../layouts/TeacherShell';
import { teacherService } from '../services/teacherService';

type NotificationKey = 'completionAlerts' | 'deadlineReminders' | 'adminNotifications';
type Prefs = Record<NotificationKey, boolean>;

const PREFS_KEY = 'pawpaths_teacher_notifications';
const DEFAULT_PREFS: Prefs = { completionAlerts: true, deadlineReminders: true, adminNotifications: true };

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </span>
      <h2 className="text-lg font-extrabold text-ink">{children}</h2>
    </div>
  );
}

function Toggle({
  icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface p-4">
      <div className="flex min-w-0 items-center gap-4">
        <span aria-hidden="true" className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand sm:flex [&>svg]:h-5 [&>svg]:w-5">
          {icon}
        </span>
        <div className="min-w-0">
          <p id={`${id}-l`} className="font-bold text-ink">{label}</p>
          <p id={`${id}-d`} className="text-sm text-muted">{description}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-d`}
        onClick={() => onChange(!checked)}
        className="flex h-11 w-14 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        <span aria-hidden="true" className={`relative inline-block h-7 w-12 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-slate-400'}`}>
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
        </span>
      </button>
    </div>
  );
}

const TeacherProfile = () => {
  const { t } = useTranslation('teacher');
  const { data: profile, loading, error, reload } = useLoad(teacherService.getProfile);
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);

  function setPref(key: NotificationKey, value: boolean) {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: preference lasts for this visit only */
      }
      return next;
    });
  }

  const title = t('profile.title');

  if (loading) {
    return (
      <TeacherShell title={title}>
        <LoadingState label={t('profile.loading')} />
      </TeacherShell>
    );
  }
  if (error || !profile) {
    return (
      <TeacherShell title={title}>
        <PageHeader title={title} subtitle={t('profile.subtitle')} />
        <ErrorState message={t('profile.error')} onRetry={reload} />
      </TeacherShell>
    );
  }

  const comingSoon = t('actions.comingSoon');
  const name = profile.fullName || t('roles.teacher');

  return (
    <TeacherShell title={title}>
      <PageHeader title={title} subtitle={t('profile.subtitle')} />

      <Card className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Avatar name={name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-xl font-extrabold text-ink">{name}</p>
          <p className="truncate text-muted">{profile.email}</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Chip tone="lime">{t('roles.teacher')}</Chip>
          {profile.subject && <Chip>{profile.subject}</Chip>}
        </div>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<User />}>{t('profile.personal.title')}</SectionTitle>
          <div className="space-y-4">
            <Field label={t('profile.personal.fullName')} value={profile.fullName || ''} readOnly />
            <Field type="email" label={t('profile.personal.email')} value={profile.email || ''} readOnly />
            <Field as="textarea" rows={2} label={t('profile.personal.classes')} value={profile.assignedClasses || ''} readOnly />
            <Field label={t('profile.personal.subject')} value={profile.subject || ''} readOnly />
            <Field type="tel" label={t('profile.personal.phone')} value={profile.phone || ''} readOnly />
            <p className="text-sm text-muted">{t('profile.personal.readOnlyNote')}</p>
            <Button disabled title={comingSoon} aria-label={`${t('profile.personal.save')} (${comingSoon})`} className="w-full">
              {t('profile.personal.save')}
            </Button>
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Lock />}>{t('profile.password.title')}</SectionTitle>
          <fieldset disabled className="space-y-4">
            <legend className="sr-only">{t('profile.password.title')}</legend>
            <Field type="password" autoComplete="current-password" label={t('profile.password.current')} />
            <Field type="password" autoComplete="new-password" label={t('profile.password.new')} hint={t('profile.password.hint')} />
            <Field type="password" autoComplete="new-password" label={t('profile.password.confirm')} />
            <p className="text-sm text-muted">{t('profile.password.note')}</p>
            <Button disabled title={comingSoon} aria-label={`${t('profile.password.save')} (${comingSoon})`} className="w-full">
              {t('profile.password.save')}
            </Button>
          </fieldset>
        </Card>
      </div>

      <Card>
        <SectionTitle icon={<Bell />}>{t('profile.notifications.title')}</SectionTitle>
        <div className="space-y-3">
          <Toggle
            icon={<CheckCircle2 />}
            label={t('profile.notifications.completion.label')}
            description={t('profile.notifications.completion.description')}
            checked={prefs.completionAlerts}
            onChange={(v) => setPref('completionAlerts', v)}
          />
          <Toggle
            icon={<Clock />}
            label={t('profile.notifications.deadline.label')}
            description={t('profile.notifications.deadline.description')}
            checked={prefs.deadlineReminders}
            onChange={(v) => setPref('deadlineReminders', v)}
          />
          <Toggle
            icon={<Shield />}
            label={t('profile.notifications.admin.label')}
            description={t('profile.notifications.admin.description')}
            checked={prefs.adminNotifications}
            onChange={(v) => setPref('adminNotifications', v)}
          />
        </div>
        <p className="mt-4 text-sm text-muted">{t('profile.notifications.note')}</p>
      </Card>
    </TeacherShell>
  );
};

export default TeacherProfile;
