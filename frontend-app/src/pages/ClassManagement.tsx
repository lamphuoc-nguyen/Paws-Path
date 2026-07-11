import {
  Search, Plus, ChevronDown, Zap, MessageSquare, Users,
  MoreVertical, TrendingUp, AlertTriangle, CheckCircle, ClipboardList,
  X, Wifi, WifiOff, Calendar, Send, Loader2, RefreshCcw
} from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import {
  teacherService,
  type SchoolClass,
  type SchoolStudent,
  type ClassSession,
  type AttendanceSubmitRequest,
  type FeedbackSendRequest,
} from '../services/teacherService';

// ─── Attendance Modal ─────────────────────────────────────────────────────────
interface AttendanceModalProps {
  students: SchoolStudent[];
  classId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const AttendanceModal = ({ students, classId, onClose, onSuccess }: AttendanceModalProps) => {
  const today = new Date().toISOString().split('T')[0];
  const [statuses, setStatuses] = useState<Record<string, 'PRESENT' | 'ABSENT_EXCUSED' | 'ABSENT_UNEXCUSED'>>(() =>
    Object.fromEntries(students.map(s => [s.id, 'PRESENT']))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cycleStatus = (id: string) => {
    setStatuses(prev => {
      const cur = prev[id];
      const next = cur === 'PRESENT' ? 'ABSENT_EXCUSED' : cur === 'ABSENT_EXCUSED' ? 'ABSENT_UNEXCUSED' : 'PRESENT';
      return { ...prev, [id]: next };
    });
  };

  const statusLabel: Record<string, string> = {
    PRESENT: 'Có mặt',
    ABSENT_EXCUSED: 'Vắng phép',
    ABSENT_UNEXCUSED: 'Vắng không phép',
  };

  const statusStyle: Record<string, string> = {
    PRESENT: 'bg-green-100 text-green-700 border-green-300',
    ABSENT_EXCUSED: 'bg-amber-100 text-amber-700 border-amber-300',
    ABSENT_UNEXCUSED: 'bg-red-100 text-red-700 border-red-300',
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const req: AttendanceSubmitRequest = {
        date: today,
        students: Object.entries(statuses).map(([studentId, status]) => ({ studentId, status })),
      };
      await teacherService.submitAttendance(classId, req);
      onSuccess();
      onClose();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gửi điểm danh thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Điểm danh hôm nay</h3>
              <p className="text-xs text-slate-500">{today} · {students.length} học sinh</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Student List */}
        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          {students.map(s => (
            <div key={s.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-400 text-white flex items-center justify-center font-bold text-sm">
                  {s.fullName.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase()}
                </div>
                <span className="font-medium text-slate-800 text-sm">{s.fullName}</span>
              </div>
              <button
                onClick={() => cycleStatus(s.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${statusStyle[statuses[s.id]]}`}
              >
                {statusLabel[statuses[s.id]]}
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        {error && <p className="px-6 text-sm text-red-500">{error}</p>}
        <div className="p-6 border-t border-slate-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors">
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-3 rounded-xl bg-[#1A1A4E] text-white font-semibold hover:bg-[#0F1235] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Gửi điểm danh
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Feedback Modal ───────────────────────────────────────────────────────────
interface FeedbackModalProps {
  student: SchoolStudent;
  onClose: () => void;
  onSuccess: () => void;
}

const FeedbackModal = ({ student, onClose, onSuccess }: FeedbackModalProps) => {
  const [type, setType] = useState<'KUDOS' | 'REMINDER'>('KUDOS');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!message.trim()) { setError('Vui lòng nhập nội dung feedback.'); return; }
    setSubmitting(true);
    setError(null);
    try {
      const req: FeedbackSendRequest = { type, message: message.trim() };
      await teacherService.sendFeedback(student.id, req);
      onSuccess();
      onClose();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gửi feedback thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Gửi Feedback</h3>
              <p className="text-xs text-slate-500">{student.fullName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Type Toggle */}
          <div className="flex gap-3">
            {(['KUDOS', 'REMINDER'] as const).map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                  type === t
                    ? t === 'KUDOS'
                      ? 'bg-green-500 text-white border-green-500'
                      : 'bg-amber-500 text-white border-amber-500'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t === 'KUDOS' ? '🌟 Khen ngợi' : '⚠️ Nhắc nhở'}
              </button>
            ))}
          </div>

          {/* Message */}
          <textarea
            rows={4}
            placeholder={type === 'KUDOS' ? 'Viết lời khen cho học sinh...' : 'Viết nội dung nhắc nhở...'}
            value={message}
            onChange={e => { setMessage(e.target.value); setError(null); }}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-200 resize-none"
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors">
              Hủy
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-[#1A1A4E] text-white font-semibold hover:bg-[#0F1235] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Gửi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const ClassManagement = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(searchParams.get('class'));
  const [students, setStudents] = useState<SchoolStudent[]>([]);
  const [activeSession, setActiveSession] = useState<ClassSession | null>(null);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAttendance, setShowAttendance] = useState(false);
  const [feedbackStudent, setFeedbackStudent] = useState<SchoolStudent | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // ── Fetch Classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await teacherService.getClasses();
        setClasses(data);
        if (!selectedClassId && data.length > 0) {
          setSelectedClassId(data[0].id);
        }
      } catch (e) {
        console.error('Failed to load classes', e);
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchClasses();
  }, []);

  // ── Fetch Students + Active Session when class changes
  useEffect(() => {
    if (!selectedClassId) return;
    const fetchClassData = async () => {
      setLoadingStudents(true);
      try {
        const [studentsData, sessionData] = await Promise.all([
          teacherService.getStudentsInClass(selectedClassId),
          teacherService.getActiveSession(selectedClassId),
        ]);
        setStudents(studentsData);
        setActiveSession(sessionData);
      } catch (e) {
        console.error('Failed to load class data', e);
      } finally {
        setLoadingStudents(false);
      }
    };
    fetchClassData();
  }, [selectedClassId]);

  // ── Close action menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setActionMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleStartSession = async () => {
    if (!selectedClassId) return;
    setSessionLoading(true);
    try {
      const session = await teacherService.startSession(selectedClassId);
      setActiveSession(session);
      showToast('Buổi học đã bắt đầu!');
      // Start also opens the 3D map + live monitoring in one step.
      navigate(`/map?classId=${selectedClassId}`);
    } catch (e: any) {
      showToast(e?.response?.data?.message || 'Không thể bắt đầu buổi học.', 'error');
    } finally {
      setSessionLoading(false);
    }
  };

  const handleOpenLiveMonitoring = () => {
    if (!selectedClassId) return;
    navigate(`/map?classId=${selectedClassId}`);
  };

  const handleEndSession = async () => {
    if (!selectedClassId) return;
    setSessionLoading(true);
    try {
      await teacherService.endSession(selectedClassId);
      setActiveSession(null);
      showToast('Buổi học đã kết thúc.');
    } catch (e: any) {
      showToast(e?.response?.data?.message || 'Không thể kết thúc buổi học.', 'error');
    } finally {
      setSessionLoading(false);
    }
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);
  const filteredStudents = students.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = students.filter(s => s.status === 'Active').length;
  const needsReviewCount = students.filter(s => s.status === 'Needs Review').length;

  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      <Sidebar />

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] px-5 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2 transition-all animate-fade-in
          ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {/* Modals */}
      {showAttendance && selectedClassId && (
        <AttendanceModal
          students={students}
          classId={selectedClassId}
          onClose={() => setShowAttendance(false)}
          onSuccess={() => showToast('Điểm danh thành công!')}
        />
      )}
      {feedbackStudent && (
        <FeedbackModal
          student={feedbackStudent}
          onClose={() => setFeedbackStudent(null)}
          onSuccess={() => showToast(`Đã gửi feedback cho ${feedbackStudent.fullName}`)}
        />
      )}

      <main className="flex-1 ml-[395px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">

          {/* Header */}
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-indigo-800 mb-1">Class Management</h1>
              <p className="text-slate-500">Chọn lớp để xem danh sách học sinh và quản lý hoạt động.</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Combined Start Session + Open 3D Map monitoring button */}
              {activeSession ? (
                <button
                  onClick={handleOpenLiveMonitoring}
                  disabled={!selectedClassId}
                  className="flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium shadow-md transition-all disabled:opacity-60"
                >
                  <Wifi className="w-4 h-4" />
                  Xem trực tiếp (Live)
                </button>
              ) : (
                <button
                  onClick={handleStartSession}
                  disabled={sessionLoading || !selectedClassId}
                  className="flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium shadow-md transition-all disabled:opacity-60"
                >
                  {sessionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                  Bắt đầu + Xem 3D Map
                </button>
              )}
              {activeSession && (
                <button
                  onClick={handleEndSession}
                  disabled={sessionLoading}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium shadow-md transition-all disabled:opacity-60"
                >
                  {sessionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
                  Kết thúc buổi học
                </button>
              )}
            </div>
          </header>

          {/* Live Session Banner */}
          {activeSession && (
            <div className="mb-6 flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-5 py-3.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <p className="text-sm font-semibold text-green-700">
                Buổi học đang diễn ra — Session ID: <span className="font-mono text-xs">{activeSession.id}</span>
              </p>
              <span className="ml-auto text-xs text-green-600">Bắt đầu: {new Date(activeSession.startedAt).toLocaleTimeString('vi-VN')}</span>
            </div>
          )}

          {/* Class Tabs */}
          <div className="flex space-x-3 mb-8 flex-wrap gap-y-3">
            {loadingClasses ? (
              <div className="flex gap-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-36 h-20 bg-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : classes.length === 0 ? (
              <p className="text-sm text-slate-500 italic">Bạn chưa được phân công lớp nào.</p>
            ) : (
              classes.map(cls => {
                const isActive = selectedClassId === cls.id;
                return (
                  <button
                    key={cls.id}
                    onClick={() => { setSelectedClassId(cls.id); setSearchTerm(''); }}
                    className={`flex flex-col items-center px-6 py-4 rounded-xl transition-all min-w-[140px] ${
                      isActive
                        ? 'bg-white border-2 border-purple-500 text-purple-600 shadow-sm'
                        : 'bg-[#EDE9F9] text-slate-600 hover:bg-[#DDD6FE] hover:text-purple-700'
                    }`}
                  >
                    <span className="font-semibold text-sm">{cls.name}</span>
                    <span className="text-xs text-slate-500 mt-0.5">
                      {cls.studentCount ?? '—'} học sinh
                    </span>
                    <span className="text-xs text-slate-400">Khối {cls.grade}</span>
                    {isActive && <ChevronDown className="w-4 h-4 mt-1 text-purple-500" />}
                  </button>
                );
              })
            )}
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" /> Tổng học sinh
              </h3>
              <div className="text-3xl font-bold text-indigo-600">{loadingStudents ? '—' : students.length}</div>
              <p className="text-xs text-slate-400 mt-1">{selectedClass?.name ?? 'Chưa chọn lớp'}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-purple-500" /> Đang hoạt động
              </h3>
              <div className="text-3xl font-bold text-indigo-600">{loadingStudents ? '—' : activeCount}</div>
              <p className="text-xs text-slate-400 mt-1">Học sinh active</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" /> Cần chú ý
              </h3>
              <div className="text-3xl font-bold text-red-500">{loadingStudents ? '—' : needsReviewCount}</div>
              <p className="text-xs text-slate-400 mt-1">Học sinh cần theo dõi</p>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-8">
            {/* Table Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-indigo-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-500" />
                Danh sách học sinh
                {!loadingStudents && (
                  <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">
                    {filteredStudents.length}/{students.length}
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-3">
                {/* Refresh */}
                <button
                  onClick={() => { if (selectedClassId) setSelectedClassId(s => s); }}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                  title="Làm mới"
                >
                  <RefreshCcw className="w-4 h-4" />
                </button>
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-200 w-52"
                  />
                </div>
                {/* Attendance */}
                <button
                  onClick={() => setShowAttendance(true)}
                  disabled={students.length === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Calendar className="w-4 h-4" /> Điểm danh
                </button>
                {/* Add Student placeholder */}
                <button className="flex items-center gap-2 px-4 py-2 border border-purple-300 text-purple-600 rounded-full text-sm hover:bg-purple-50 transition-colors">
                  <Plus className="w-4 h-4" /> Thêm học sinh
                </button>
              </div>
            </div>

            {/* Table Body */}
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Họ tên</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Username</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Năm sinh</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Tiến độ</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Hoạt động</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loadingStudents ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(7)].map((__, j) => (
                          <td key={j} className="px-6 py-4">
                            <div className="h-4 bg-slate-200 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : filteredStudents.length > 0 ? (
                    filteredStudents.map(s => {
                      const initials = s.fullName.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase();
                      const progress = s.progress ?? 0;
                      const status = s.status ?? 'Active';
                      const statusStyle =
                        status === 'Active' ? 'bg-green-100 text-green-800' :
                        status === 'Needs Review' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-600';
                      const StatusIcon =
                        status === 'Active' ? CheckCircle :
                        status === 'Needs Review' ? AlertTriangle :
                        Users;

                      return (
                        <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                          {/* Name */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-400 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                                {initials}
                              </div>
                              <span className="font-semibold text-slate-800 text-sm">{s.fullName}</span>
                            </div>
                          </td>
                          {/* Username */}
                          <td className="px-6 py-4 text-sm text-slate-500 font-mono">{s.username || '—'}</td>
                          {/* Birth year */}
                          <td className="px-6 py-4 text-sm text-slate-600">{s.birthYear || '—'}</td>
                          {/* Progress */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500 font-medium">{progress}%</span>
                            </div>
                          </td>
                          {/* Status */}
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              {status}
                            </span>
                          </td>
                          {/* Recent activity */}
                          <td className="px-6 py-4 text-sm text-slate-400">{s.recentActivity || 'Chưa có'}</td>
                          {/* Actions */}
                          <td className="px-6 py-4">
                            <div className="relative" ref={actionMenuRef}>
                              <button
                                onClick={() => setActionMenuId(actionMenuId === s.id ? null : s.id)}
                                className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              {actionMenuId === s.id && (
                                <div className="absolute right-0 top-9 z-20 bg-white rounded-xl shadow-xl border border-slate-100 w-44 py-1 animate-fade-in">
                                  <button
                                    onClick={() => { setFeedbackStudent(s); setActionMenuId(null); }}
                                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-purple-50 hover:text-purple-600 flex items-center gap-2 transition-colors"
                                  >
                                    <MessageSquare className="w-4 h-4" /> Gửi Feedback
                                  </button>
                                  <button className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 transition-colors">
                                    <Zap className="w-4 h-4" /> Xem hoạt động
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3 text-slate-400">
                          <Users className="w-10 h-10" />
                          <p className="text-sm font-medium">
                            {searchTerm ? `Không tìm thấy học sinh với từ khóa "${searchTerm}"` : 'Lớp này chưa có học sinh nào.'}
                          </p>
                          {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="text-xs text-purple-600 underline">Xóa tìm kiếm</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <span className="font-semibold text-indigo-800">Thao tác nhanh</span>
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => setShowAttendance(true)}
                disabled={students.length === 0}
                className="px-4 py-2 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Calendar className="w-4 h-4" /> Điểm danh
              </button>
              <button
                onClick={activeSession ? handleEndSession : handleStartSession}
                disabled={sessionLoading || !selectedClassId}
                className={`px-4 py-2 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50 ${
                  activeSession ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {sessionLoading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : activeSession ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />
                }
                {activeSession ? 'Kết thúc buổi học' : 'Bắt đầu buổi học'}
              </button>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-colors flex items-center gap-2">
                <Plus className="w-4 h-4" /> Tạo bài tập
              </button>
              <button className="px-4 py-2 border border-purple-400 text-purple-600 rounded-full font-medium hover:bg-purple-50 transition-colors flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> Nhắn tin lớp
              </button>
            </div>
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

export default ClassManagement;
