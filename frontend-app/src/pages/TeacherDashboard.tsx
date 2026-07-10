import { Link } from 'react-router-dom';
import { BarChart3, Clock, AlertTriangle, BookOpen, TrendingUp, Map, ArrowRight, Calendar, CheckCircle, ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { teacherService, type SchoolClass, type UserProfile } from '../services/teacherService';

const TeacherDashboard = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, classesData] = await Promise.all([
          teacherService.getProfile(),
          teacherService.getClasses()
        ]);
        setProfile(profileData);
        setClasses(classesData);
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

  // Mock data for charts and stats matching the design spec
  const chartData = [
    { day: 'Mon', hours: 2.1 },
    { day: 'Tue', hours: 3.5 },
    { day: 'Wed', hours: 2.8 },
    { day: 'Thu', hours: 4.2 },
    { day: 'Fri', hours: 3.1 },
    { day: 'Sat', hours: 1.5 },
    { day: 'Sun', hours: 0.8 },
  ];

  const topClasses = [
    { name: 'Class 6A', progress: 78, students: 28, trend: '+5%' },
    { name: 'Class 6B', progress: 65, students: 25, trend: '+2%' },
    { name: 'Class 6C', progress: 82, students: 30, trend: '+8%' },
  ];

  const deadlines = [
    { title: 'Africa Map Quiz', daysLeft: 2, className: 'Class 6A', color: 'bg-amber-400', icon: '🌍' },
    { title: '5 Oceans Assignment', daysLeft: 5, className: 'Class 6B', color: 'bg-blue-500', icon: '🌊' },
    { title: 'Asia Capitals Test', daysLeft: 7, className: 'Class 6C', color: 'bg-purple-500', icon: '🏮' },
  ];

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
                <div className="text-5xl font-bold text-red-500 leading-none">5</div>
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
              <div className="text-5xl font-bold text-[#1A1A4E] leading-none">7</div>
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
              <div className="text-5xl font-bold text-[#1A1A4E] leading-none">3.1h</div>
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
                    <>
                      <div className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-400 text-white flex items-center justify-center font-bold text-lg shadow-inner uppercase">
                            6A
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-base">Class 6A</h4>
                            <p className="text-sm text-slate-500 font-medium">28 students · Grade 6</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">28 Students</span>
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">78%</span>
                          <Link to="/class-management?class=6A" className="px-4 py-2 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow-md">View</Link>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-white flex items-center justify-center font-bold text-lg shadow-inner uppercase">
                            6B
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-base">Class 6B</h4>
                            <p className="text-sm text-slate-500 font-medium">25 students · Grade 6</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">25 Students</span>
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">65%</span>
                          <Link to="/class-management?class=6B" className="px-4 py-2 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow-md">View</Link>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-400 text-white flex items-center justify-center font-bold text-lg shadow-inner uppercase">
                            6C
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-base">Class 6C</h4>
                            <p className="text-sm text-slate-500 font-medium">30 students · Grade 6</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">30 Students</span>
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">82%</span>
                          <Link to="/class-management?class=6C" className="px-4 py-2 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow-md">View</Link>
                        </div>
                      </div>
                    </>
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
                  <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold">{deadlines.length}</span>
                </div>
                <div className="space-y-4 mb-6">
                  {deadlines.map((deadline, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-green-100">
                      <div className={`w-10 h-10 rounded-full ${deadline.color} flex items-center justify-center text-white text-lg`}>
                        {deadline.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800">{deadline.title}</h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">{deadline.daysLeft} days left · {deadline.className}</p>
                      </div>
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">{deadline.daysLeft} days</span>
                    </div>
                  ))}
                </div>
                <button className="w-full py-3.5 bg-[#1A1A4E] hover:bg-[#0F1235] text-white rounded-full text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Complete Assignment
                </button>
              </div>
            </div>

            {/* Right Column - Charts */}
            <div className="space-y-6">
              {/* Daily 3D Map Interaction Hours Bar Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-[#1A1A4E] uppercase mb-6 tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-500" />
                  Daily 3D Map Interaction Hours
                </h3>
                <div className="h-64 flex items-end justify-around gap-2 px-2">
                  {chartData.map((data, index) => (
                    <div key={index} className="flex flex-col items-center flex-1 h-full">
                      <div
                        className="w-full bg-gradient-to-t from-purple-500 to-pink-400 rounded-t-lg transition-all hover:from-purple-400 hover:to-pink-300 cursor-pointer"
                        style={{ height: `${Math.max(data.hours / 4.2 * 100, 10)}%`, minHeight: '20px' }}
                        title={`${data.day}: ${data.hours}h`}
                      />
                      <span className="text-xs text-slate-500 mt-2 font-medium">{data.day}</span>
                      <span className="text-xs text-slate-400 font-bold">{data.hours}h</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Active Classes */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-[#1A1A4E] uppercase mb-6 tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Top Active Classes
                </h3>
                <div className="space-y-4">
                  {topClasses.map((cls, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </span>
                          <span className="font-medium text-slate-800">{cls.name}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-600">{cls.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full transition-all duration-500"
                          style={{ width: `${cls.progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{cls.students} students</span>
                        <span className="text-green-600 font-medium">{cls.trend}</span>
                      </div>
                    </div>
                  ))}
                </div>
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
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function TeacherDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <div className="min-h-screen bg-[#F6F8FF]">
            <header className="flex h-[100px] items-center justify-between bg-[#000843] px-20 text-white">
                <h1 className="text-[28px] font-extrabold">PAW&PATHS</h1>

                <div className="flex items-center gap-4">
                    <span className="rounded-full bg-white/20 px-5 py-2">
                        {user?.fullName}
                    </span>

                    <span className="rounded-full bg-[#C2FE47] px-5 py-2 font-semibold text-black">
                        Teacher
                    </span>

                    <button
                        onClick={handleLogout}
                        className="rounded-full bg-white px-5 py-2 font-semibold text-black"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="px-20 py-16">
                <h2 className="text-[42px] font-extrabold text-[#002DAC]">
                    Welcome, {user?.fullName}
                </h2>

                <p className="mt-4 text-[24px] text-gray-700">
                    Đây là dashboard tạm thời dành cho giáo viên.
                </p>

                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    <Card title="Classes" desc="Quản lý lớp học được phân công." />
                    <Card title="Assignments" desc="Tạo bài tập và nhiệm vụ địa lý." />
                    <Card title="Reports" desc="Theo dõi tiến độ của học sinh." />
                </div>
            </main>
        </div>
    );
}

function Card({ title, desc }: { title: string; desc: string }) {
    return (
        <div className="rounded-[28px] bg-white p-8 shadow">
            <h3 className="text-[28px] font-bold text-[#002DAC]">{title}</h3>
            <p className="mt-3 text-[18px] text-gray-600">{desc}</p>
        </div>
    );
}
