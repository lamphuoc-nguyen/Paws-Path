import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  ClipboardList,
  Users,
  User,
  Building2,
  PawPrint,
  Map,
} from 'lucide-react';

const navItems = [
  { icon: Home, label: 'Dashboard', path: '/teacher-dashboard' },
  { icon: BookOpen, label: 'Courses', path: '/class-management' },
  { icon: Map, label: '3D Map', path: '/3d-map' },
  { icon: ClipboardList, label: 'Assignments', path: '/assignments' },
  { icon: Users, label: 'Student', path: '/student' },
  { icon: User, label: 'Teacher Profile', path: '/teacher' },
  { icon: Building2, label: 'School Profile', path: '/school-profile' },
];

const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside className="w-[260px] bg-[#0F1235] text-white flex flex-col h-screen fixed left-0 top-0 overflow-y-auto z-50">
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-700/30">
        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-[#C4FF47]">
          <PawPrint className="w-5 h-5" />
        </div>
        <span className="text-xl font-bold tracking-wider">PAW&PATHS</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 mt-4 space-y-2">
        {navItems.map((item, index) => {
          const isActive = currentPath === item.path;
          return (
            <Link
              key={index}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'border border-purple-500/50 bg-[#1A1A4E] text-white shadow-[0_0_15px_rgba(108,92,231,0.2)]'
                  : 'hover:bg-[#1A1A4E] text-slate-400 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'opacity-80'}`} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-6 mt-auto border-t border-slate-700/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
            L
          </div>
          <div>
            <p className="text-sm font-semibold">Ms. Lan Nguyen</p>
            <p className="text-xs text-slate-400 mt-0.5">Teacher</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;