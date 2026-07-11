import { useState, useEffect } from 'react';
import { Search, Plus, MoreVertical, CheckCircle, AlertTriangle, Filter, Users, BookOpen, MessageSquare, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { teacherService, type SchoolStudent } from '../services/teacherService';

type StudentRow = SchoolStudent & { grade: string };

const StudentDirectory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const classes = await teacherService.getClasses();
        const results = await Promise.allSettled(
          classes.map(cls =>
            teacherService.getStudentsInClass(cls.id).then(sts =>
              sts.map(s => ({ ...s, grade: cls.grade }))
            )
          )
        );
        const all = results
          .filter((r): r is PromiseFulfilledResult<StudentRow[]> => r.status === 'fulfilled')
          .flatMap(r => r.value);
        // Deduplicate by student id
        const seen = new Set<string>();
        setStudents(all.filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; }));
      } catch (e) {
        setError('Không thể tải danh sách học sinh.');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s =>
    (s.fullName ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.username ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      case 'Needs Review': return 'bg-amber-100 text-amber-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return <CheckCircle className="w-3.5 h-3.5 text-green-600" />;
      case 'Inactive': return <Filter className="w-3.5 h-3.5 text-gray-500" />;
      case 'Needs Review': return <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />;
      default: return <Filter className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-[395px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
          {/* Page Header */}
          <header className="mb-10">
            <h1 className="text-4xl font-bold text-[#1A1A4E] mb-2 tracking-tight">Student Directory</h1>
            <p className="text-slate-500 font-medium">All students currently enrolled in your classes.</p>
          </header>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
            </div>
          ) : error ? (
            <p className="text-sm text-red-500 italic">{error}</p>
          ) : (
            <>
          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{students.length}</p>
                <p className="text-sm text-slate-500">Total Students</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{students.filter(s => (s.status ?? '') === 'ACTIVE' || (s.status ?? '') === 'Active').length}</p>
                <p className="text-sm text-slate-500">Active</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{students.filter(s => (s.status ?? '').toLowerCase() === 'pending').length}</p>
                <p className="text-sm text-slate-500">Pending</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                <Filter className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{[...new Set(students.map(s => s.grade))].length}</p>
                <p className="text-sm text-slate-500">Grades</p>
              </div>
            </div>
          </div>

          {/* Student Table Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Table Header */}
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-500" />
                Student Roster
              </h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64 sm:w-80 pl-12 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-slate-50/50 transition-all text-sm"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 border border-purple-300 text-purple-600 rounded-full hover:bg-purple-50 transition-colors text-sm font-medium">
                  <Plus className="w-4 h-4" /> Add Student
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">FULL NAME</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">GRADE</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">PROGRESS</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">STATUS</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">RECENT ACTIVITY</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((s) => {
                      const name = s.fullName ?? s.username ?? '?';
                      const initials = name.split(' ').slice(-2).map((w: string) => w[0]).join('').toUpperCase();
                      const progress = s.progress ?? 0;
                      const status = s.status ?? 'ACTIVE';
                      return (
                      <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                              {initials}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">{name}</p>
                              <p className="text-xs text-slate-400 font-mono">{s.username || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">Khối {s.grade}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full transition-all duration-700"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-sm font-bold text-slate-700 w-12 text-right">{progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusStyle(status)}`}>
                            {getStatusIcon(status)}
                            {status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-500">{s.recentActivity ?? 'Chưa có'}</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <button className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="View details">
                              <BookOpen className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="Message">
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="More actions">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                        <div className="flex flex-col items-center gap-3">
                          <Users className="w-12 h-12 text-slate-300" />
                          <p>No students found matching your search.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Hiển thị <span className="font-semibold text-slate-800">{filteredStudents.length}</span> / <span className="font-semibold text-slate-800">{students.length}</span> học sinh
              </p>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors disabled:opacity-50" disabled>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="px-3 py-1.5 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors disabled:opacity-50" disabled>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-white bg-[#0F1235] py-3 rounded-b-2xl">
          © 2026 Paws-Path. All rights reserved.
        </footer>
      </main>
    </div>
  );
};

export default StudentDirectory;
