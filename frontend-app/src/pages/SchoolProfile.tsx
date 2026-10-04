import { Building2, Hash, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card, PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../context/AuthContext';
import TeacherShell from '../layouts/TeacherShell';

const SchoolProfile = () => {
  const { t } = useTranslation('teacher');
  const { user } = useAuth();
  const schoolName = user?.schoolName || t('school.defaultName');

  const details = [
    { key: 'id', icon: <Hash className="h-5 w-5" />, label: t('school.id'), value: t('school.idValue') },
    { key: 'location', icon: <MapPin className="h-5 w-5" />, label: t('school.location'), value: t('school.locationValue') },
  ];

  return (
    <TeacherShell title={t('school.title')}>
      <PageHeader title={t('school.title')} subtitle={t('school.subtitle')} />
      <Card className="max-w-2xl">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-6">
          <span
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ink text-accent"
          >
            <Building2 className="h-8 w-8" />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-ink sm:text-2xl">{schoolName}</h2>
            <p className="text-muted">{t('school.partner')}</p>
          </div>
        </div>
        <dl className="grid gap-5 sm:grid-cols-2">
          {details.map((d) => (
            <div key={d.key} className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                {d.icon}
              </span>
              <div className="min-w-0">
                <dt className="text-sm font-semibold text-muted">{d.label}</dt>
                <dd className="mt-0.5 text-lg font-bold text-ink">{d.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Card>
    </TeacherShell>
  );
};

export default SchoolProfile;
