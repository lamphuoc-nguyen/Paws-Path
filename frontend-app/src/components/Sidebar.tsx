import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  ClipboardList,
  Users,
  User,
  Building2,
  Map,
} from 'lucide-react';
import Logo from '../assets/LOGO.svg';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { icon: Home, label: 'Dashboard', path: '/teacher-dashboard' },
  { icon: BookOpen, label: 'Courses', path: '/class-management' },
  { icon: Map, label: 'Resource', path: '/3d-map' },
  { icon: ClipboardList, label: 'Assignments', path: '/assignments' },
  { icon: Users, label: 'Student', path: '/student' },
  { icon: User, label: 'Teacher Profile', path: '/teacher' },
  { icon: Building2, label: 'School Profile', path: '/school-profile' },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { user, logout } = useAuth();

  const profileName = user?.fullName || 'Teacher';
  const profileRole = 'Teacher';
  const avatarText = profileName.charAt(0).toUpperCase() || 'T';

  return (
    <aside className="w-[395px] shrink-0 bg-[#090F43] px-[72px] py-[46px] text-white flex flex-col h-screen fixed left-0 top-0 overflow-hidden z-50">
      {/* Logo */}
      <img
        src={Logo}
        alt="PAW&PATHS"
        className="h-[48px] object-contain shrink-0 self-start"
      />

      {/* Navigation */}
      <nav className="mt-[40px] flex flex-col gap-[16px] shrink-0">
        {navItems.map((item, index) => {
          const isActive = currentPath === item.path;
          return (
            <Link
              key={index}
              to={item.path}
              className={`flex h-[54px] w-[247px] items-center gap-3 rounded-[8px] border px-5 text-left text-[16px] font-extrabold transition ${
                isActive
                  ? 'border-[#C2FE47] bg-white/20 shadow-[0_0_0_1px_#C2FE47]'
                  : 'border-white/15 bg-white/20 hover:border-[#C2FE47]/70'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Divider */}
      <div className="mt-[40px] h-px w-[250px] bg-white/25 shrink-0" />

      {/* User Profile */}
      <div className="mt-8 flex items-center gap-4 shrink-0">
        <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-gradient-to-b from-[#75D6FF] to-[#2667F2] text-[32px] font-extrabold shrink-0">
          {avatarText}
        </div>
        <div className="truncate">
          <div className="text-[16px] font-extrabold truncate">{profileName}</div>
          <div className="text-[11px] font-medium text-white/80">{profileRole}</div>
        </div>
      </div>

      {/* Logout button to match DashboardSidebar exactly */}
      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="mt-8 rounded-full border border-white/30 px-6 py-2 text-[14px] font-semibold transition hover:bg-white hover:text-[#090F43]"
      >
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;