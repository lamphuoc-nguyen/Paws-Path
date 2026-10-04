import { Building2, BookOpen, ClipboardList, Home, LayoutDashboard, Map, User, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import AppShell from './AppShell';
import type { ShellNavItem } from './AppShell';

/** Teacher / school-staff shell: picks navigation by role and wires logout. */
export default function TeacherShell({ title, children }: { title?: string; children: ReactNode }) {
  const { t } = useTranslation('teacher');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isSchool = user?.role === 'SCHOOL';

  const items: ShellNavItem[] = isSchool
    ? [
        { key: 'school', label: t('nav.schoolDashboard'), icon: <LayoutDashboard />, to: '/school' },
        { key: 'classes', label: t('nav.classes'), icon: <BookOpen />, to: '/class-management' },
        { key: 'students', label: t('nav.students'), icon: <Users />, to: '/student' },
        { key: 'schoolProfile', label: t('nav.schoolProfile'), icon: <Building2 />, to: '/school-profile' },
      ]
    : [
        { key: 'dashboard', label: t('nav.dashboard'), icon: <Home />, to: '/teacher-dashboard' },
        { key: 'classes', label: t('nav.classes'), icon: <BookOpen />, to: '/class-management' },
        { key: 'map', label: t('nav.map'), icon: <Map />, to: '/3d-map' },
        { key: 'assignments', label: t('nav.assignments'), icon: <ClipboardList />, to: '/assignments' },
        { key: 'students', label: t('nav.students'), icon: <Users />, to: '/student' },
        { key: 'profile', label: t('nav.profile'), icon: <User />, to: '/teacher' },
        { key: 'schoolProfile', label: t('nav.schoolProfile'), icon: <Building2 />, to: '/school-profile' },
      ];

  return (
    <AppShell
      items={items}
      profileName={user?.fullName || t(isSchool ? 'roles.school' : 'roles.teacher')}
      profileRole={t(isSchool ? 'roles.school' : 'roles.teacher')}
      title={title}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {children}
    </AppShell>
  );
}
