import { Link } from 'react-router-dom';
import { BarChart3, Clock, AlertTriangle, BookOpen, TrendingUp, Map, ArrowRight, Calendar, CheckCircle, ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { teacherService, type SchoolClass, type UserProfile, type Homework } from '../services/teacherService';

const TeacherDashboard = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [stats, setStats] = useState<{ attentionCount: number; activeAssignments: number; avgInteractionHours: number; classesCount: number; totalStudents: number } | null>(null);
  const [upcomingHomeworks, setUpcomingHomeworks] = useState<(Homework & { className: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, classesData, statsData] = await Promise.all([
          teacherService.getProfile(),
          teacherService.getClasses(),
          teacherService.getDashboardStats(),
        ]);
        setProfile(profileData);
        setClasses(classesData);
        setStats(statsData);

        // Fetch upcoming homeworks across all classes
        const hwResults = await Promise.allSettled(
          classesData.map(cls =>
            teacherService.getHomeworksInClass(cls.id).then(hws => hws.map(hw => ({ ...hw, className: cls.name })))
          )
        );
        const allHw = hwResults
          .filter((r): r is PromiseFulfilledResult<(Homework & { className: string })[]> => r.status === 'fulfilled')
          .flatMap(r => r.value)
          .filter(hw => hw.dueDate && new Date(hw.dueDate) >= new Date())
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
          .slice(0, 3);
        setUpcomingHomeworks(allHw);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
        <Sidebar />
        <main className="flex-1 ml-[260px] flex flex-col min-h-screen">
          <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
            <div className="flex items-center justify-center h-64">
              <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Chart data: one bar per class showing student count as proxy for activity


  const daysUntilDue = (dateStr: string) => {
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-[260px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
          {/* Greeting Header */}
          <header className="mb-10">
            <h1 className="text-4xl font-bold text-[#1A1A4E] mb-2 tracking-tight">
              Welcome back, {profile?.fullName?.split(' ').pop() || 'Teacher'}
            </h1>
            <p className="text-slate-500 font-medium">An overview of your assigned classes today.</p>
          </header>

          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* Stat Card 1: Recently Reported Attention */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-800 tracking-wide">Recently Reported Attention</h3>
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
              </div>
              <div className="flex items-end gap-3">
                <div className="text-5xl font-bold text-red-500 leading-none">{stats?.attentionCount ?? '—'}</div>
              </div>
              <p className="text-xs text-slate-400 mt-3 font-medium">Students needing attention</p>
            </div>

            {/* Stat Card 2: Active Assignments */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-800 tracking-wide">Active Assignments</h3>
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-5xl font-bold text-[#1A1A4E] leading-none">{stats?.activeAssignments ?? '—'}</div>
              <p className="text-xs text-slate-400 mt-3 font-medium">Currently active</p>
            </div>

            {/* Stat Card 3: Avg. Interaction Hours */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-800 tracking-wide">Avg. Interaction Hours</h3>
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-5xl font-bold text-[#1A1A4E] leading-none">
                {stats ? `${stats.avgInteractionHours.toFixed(1)}h` : '—'}
              </div>
              <p className="text-xs text-slate-400 mt-3 font-medium">Per class this week</p>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {/* Left Column - Curriculum & Deadlines */}
            <div className="lg:col-span-2 space-y-6">
              {/* Curriculum Panel */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-[#1A1A4E] uppercase mb-4 tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-purple-500" />
                  Curriculum in Charge of {classes.length || 3} Classes
                </h3>
                <div className="space-y-3">
                  {classes.length > 0 ? (
                    classes.map((cls) => (
                      <div key={cls.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-400 text-white flex items-center justify-center font-bold text-lg shadow-inner uppercase">
                            {cls.name.substring(0, 2)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-base">{cls.name}</h4>
                            <p className="text-sm text-slate-500 font-medium">{cls.studentCount || 0} students · Grade {cls.grade}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                            {cls.studentCount || 0} Students
                          </span>
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                            {cls.progress || 75}%
                          </span>
                          <Link to={`/class-management?class=${cls.id}`} className="px-4 py-2 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow-md">
                            View
                          </Link>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic py-4">Chưa có lớp nào được phân công. Vui lòng liên hệ quản lý trường.</p>
                  )}
                </div>
              </div>

              {/* Upcoming Deadlines */}
              <div className="bg-[#F0FDF4] rounded-2xl p-6 shadow-sm border border-green-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-sm font-bold text-green-700 tracking-wide flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Upcoming Deadlines
                  </h3>
                  <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold">{upcomingHomeworks.length}</span>
                </div>
                <div className="space-y-4 mb-6">
                  {upcomingHomeworks.length === 0 ? (
                    <p className="text-sm text-slate-500 italic py-2">Không có bài tập sắp đến hạn.</p>
                  ) : upcomingHomeworks.map((hw, index) => {
                    const days = daysUntilDue(hw.dueDate);
                    const colors = ['bg-amber-400', 'bg-blue-500', 'bg-purple-500'];
                    const icons = ['📝', '📚', '🗂️'];
                    return (
                      <div key={hw.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-green-100">
                        <div className={`w-10 h-10 rounded-full ${colors[index % 3]} flex items-center justify-center text-white text-lg`}>
                          {icons[index % 3]}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-800">{hw.title}</h4>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{days} ngày còn lại · {hw.className}</p>
                        </div>
                        <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">{days} ngày</span>
                      </div>
                    );
                  })}
                </div>
                <Link
                  to="/assignments"
                  className="w-full py-3.5 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Xem tất cả bài tập
                </Link>
              </div>
            </div>

            {/* Right Column - Charts */}
            <div className="space-y-6">
              {/* Classes bar chart – student count per class */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-[#1A1A4E] uppercase mb-6 tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-500" />
                  Students per Class
                </h3>
                {classes.length === 0 ? (
                  <p className="text-sm text-slate-400 italic text-center py-8">Chưa có lớp được phân công.</p>
                ) : (
                  <div className="h-64 flex items-end justify-around gap-2 px-2">
                    {classes.map((cls) => {
                      const maxStudents = Math.max(...classes.map(c => c.studentCount ?? 1), 1);
                      const pct = Math.max(((cls.studentCount ?? 0) / maxStudents) * 100, 8);
                      return (
                        <div key={cls.id} className="flex flex-col items-center flex-1 h-full">
                          <div
                            className="w-full bg-gradient-to-t from-purple-500 to-pink-400 rounded-t-lg transition-all hover:from-purple-400 hover:to-pink-300 cursor-pointer"
                            style={{ height: `${pct}%`, minHeight: '20px' }}
                            title={`${cls.name}: ${cls.studentCount ?? 0} students`}
                          />
                          <span className="text-xs text-slate-500 mt-2 font-medium truncate w-full text-center">{cls.name}</span>
                          <span className="text-xs text-slate-400 font-bold">{cls.studentCount ?? 0}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Active Classes */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-[#1A1A4E] uppercase mb-6 tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Assigned Classes
                </h3>
                {classes.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">Chưa có lớp được phân công.</p>
                ) : (
                  <div className="space-y-4">
                    {classes.map((cls, index) => {
                      const maxStudents = Math.max(...classes.map(c => c.studentCount ?? 1), 1);
                      const pct = Math.round(((cls.studentCount ?? 0) / maxStudents) * 100);
                      return (
                        <div key={cls.id} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">
                                {index + 1}
                              </span>
                              <span className="font-medium text-slate-800">{cls.name}</span>
                            </div>
                            <span className="text-sm font-bold text-slate-600">{cls.studentCount ?? 0} hs</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-xs text-slate-400">Khối {cls.grade} · {cls.academicYear}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Large Action Button - Open 3D Map */}
          <div className="mb-10 text-center">
            <Link
              to="/3d-map"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-bold text-lg shadow-[0_4px_14px_0_rgba(108,92,231,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                <Map className="w-5 h-5" />
              </div>
              Open 3D Map for Teaching
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-[#0F1235] text-center py-4 mt-auto">
          <p className="text-xs text-slate-400">© 2026 Paws-Path. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default TeacherDashboard;
