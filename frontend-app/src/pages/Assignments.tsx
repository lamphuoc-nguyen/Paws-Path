import { useState, useEffect } from 'react';
import { Plus, Search, Filter, ChevronDown, Calendar, CheckCircle, Clock, AlertTriangle, MoreVertical, Edit2, Trash2, Download, Eye, BookOpen, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { teacherService, type Homework, type SchoolClass } from '../services/teacherService';

// Extend Homework with class metadata for display
type AssignmentRow = Homework & { className: string; classGrade: string };

const Assignments = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('active');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    type: 'QUIZ' as 'QUIZ' | 'EXPLORE',
    dueDate: '',
    classId: ''
  });
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const fetchedClasses: SchoolClass[] = await teacherService.getClasses();
        setClasses(fetchedClasses);
        if (fetchedClasses.length > 0 && !createForm.classId) {
           setCreateForm(prev => ({ ...prev, classId: fetchedClasses[0].id }));
        }
        const results = await Promise.allSettled(
          fetchedClasses.map(cls =>
            teacherService.getHomeworksInClass(cls.id).then(hws =>
              hws.map(hw => ({ ...hw, className: cls.name, classGrade: cls.grade }))
            )
          )
        );
        const all = results
          .filter((r): r is PromiseFulfilledResult<AssignmentRow[]> => r.status === 'fulfilled')
          .flatMap(r => r.value)
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        setAssignments(all);
      } catch (e) {
        setError('Failed to load assignments.');
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  // Derive a display-friendly status from the backend type field + dueDate
  const deriveStatus = (hw: AssignmentRow): string => {
    const now = new Date();
    const due = hw.dueDate ? new Date(hw.dueDate) : null;
    if (due && due < now) return 'Completed';
    return 'Active';
  };

  const filteredAssignments = assignments.filter(a => {
    const status = deriveStatus(a);
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || status.toLowerCase() === filterStatus.toLowerCase();
    const matchesTab = activeTab === 'all' || status.toLowerCase() === activeTab;
    return matchesSearch && matchesStatus && matchesTab;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return <CheckCircle className="w-3.5 h-3.5 text-green-600" />;
      case 'Completed': return <CheckCircle className="w-3.5 h-3.5 text-blue-600" />;
      case 'Draft': return <Clock className="w-3.5 h-3.5 text-gray-600" />;
      case 'Overdue': return <AlertTriangle className="w-3.5 h-3.5 text-red-600" />;
      default: return <Clock className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'Quiz': return 'bg-purple-100 text-purple-700';
      case 'Test': return 'bg-red-100 text-red-700';
      case 'Project': return 'bg-blue-100 text-blue-700';
      case 'Map Exercise': return 'bg-green-100 text-green-700';
      case 'Worksheet': return 'bg-amber-100 text-amber-700';
      case 'Essay': return 'bg-pink-100 text-pink-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const daysUntil = (dateStr: string) => {
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const stats = {
    total: assignments.length,
    active: assignments.filter(a => deriveStatus(a) === 'Active').length,
    completed: assignments.filter(a => deriveStatus(a) === 'Completed').length,
    draft: 0,
  };

  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-[395px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
          {/* Page Header */}
          <header className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-4xl font-bold text-[#1A1A4E] mb-2 tracking-tight">Assignments</h1>
                <p className="text-slate-500 font-medium">Create, manage, and track all class assignments.</p>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-2 px-5 py-3 bg-purple-600 text-white rounded-full font-semibold shadow-md hover:shadow-lg hover:bg-purple-700 transition-all w-full sm:w-auto"
              >
                <Plus className="w-5 h-5" /> Create Assignment
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
              </div>
            ) : error ? (
              <p className="text-sm text-red-500 italic">{error}</p>
            ) : (
              <>
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-sm text-slate-500 font-medium">Total Assignments</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{stats.total}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-sm text-slate-500 font-medium">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.active}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-sm text-slate-500 font-medium">Completed</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{stats.completed}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-sm text-slate-500 font-medium">Types</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">{[...new Set(assignments.map(a => a.type))].length}</p>
              </div>
            </div>
            </>
          )}
          </header>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-slate-200">
            {['all', 'active', 'completed', 'draft'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3 text-sm font-medium rounded-t-xl border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-purple-500 text-purple-600 bg-purple-50'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-slate-50/50 transition-all text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium"
                >
                  <Filter className="w-5 h-5 text-slate-500" />
                  <span>Status</span>
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                </button>
                {showFilterDropdown && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50">
                    {['all', 'active', 'completed', 'draft', 'overdue'].map((status) => (
                      <button
                        key={status}
                        onClick={() => { setFilterStatus(status); setShowFilterDropdown(false); }}
                        className={`w-full px-4 py-2 text-sm text-left transition-colors ${
                          filterStatus === status ? 'bg-purple-50 text-purple-600 font-medium' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium">
                <Download className="w-5 h-5 text-slate-500" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Assignments Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">ASSIGNMENT</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">CLASS</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">TYPE</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">DUE DATE</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">STATUS</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">PROGRESS</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">AVG SCORE</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssignments.length > 0 ? (
                    filteredAssignments.map((a) => {
                      const status = deriveStatus(a);
                      return (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-5">
                          <div>
                            <p className="font-semibold text-slate-800">{a.title}</p>
                            <p className="text-xs text-slate-500 truncate max-w-xs">{a.description ?? ''}</p>
                            <span className={`inline-block mt-1 px-2 py-0.5 ${getTypeStyle(a.type)} rounded-full text-xs font-medium`}>{a.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">{a.className}</span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-600">{a.type}</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-700">{formatDate(a.dueDate)}</span>
                            <span className="text-xs text-slate-400">({daysUntil(a.dueDate)} days)</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusStyle(status)}`}>
                            {getStatusIcon(status)}
                            {status}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3 min-w-[150px]">
                            <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full" style={{ width: '0%' }} />
                            </div>
                            <span className="text-sm font-bold text-slate-700 w-16 text-right">—</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-slate-400 text-sm">—</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <button className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="View">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors" title="Edit">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="More">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                            <BookOpen className="w-8 h-8 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-700 text-lg">No assignments found</p>
                            <p className="text-slate-500 mt-1">Try adjusting your search or filters</p>
                          </div>
                          <button
                            onClick={() => { setSearchTerm(''); setFilterStatus('all'); setActiveTab('all'); }}
                            className="px-4 py-2 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-colors flex items-center gap-2"
                          >
                            <X className="w-4 h-4" /> Clear Filters
                          </button>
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
                Showing <span className="font-semibold text-slate-800">{filteredAssignments.length}</span> / <span className="font-semibold text-slate-800">{assignments.length}</span> assignments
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

        </div>

        {/* Footer */}
        <footer className="bg-[#0F1235] text-center py-4 mt-auto">
          <p className="text-xs text-slate-400">© 2026 Paws-Path. All rights reserved.</p>
        </footer>
      </main>

      {/* Create Assignment Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1A4E]">Create Assignment</h2>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  value={createForm.classId}
                  onChange={(e) => setCreateForm({...createForm, classId: e.target.value})}
                >
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Geography Quiz"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  value={createForm.type}
                  onChange={(e) => setCreateForm({...createForm, type: e.target.value as any})}
                >
                  <option value="QUIZ">Quiz</option>
                  <option value="EXPLORE">Explore</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                <input 
                  type="datetime-local" 
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  value={createForm.dueDate}
                  onChange={(e) => setCreateForm({...createForm, dueDate: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  value={createForm.description}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-200 rounded-full transition-colors"
                disabled={createLoading}
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  if (!createForm.title || !createForm.dueDate || !createForm.classId) return;
                  setCreateLoading(true);
                  try {
                    const newHw = await teacherService.createHomework(createForm.classId, {
                      title: createForm.title,
                      description: createForm.description,
                      type: createForm.type,
                      dueDate: new Date(createForm.dueDate).toISOString()
                    });
                    const cls = classes.find(c => c.id === createForm.classId);
                    setAssignments(prev => [...prev, { ...newHw, className: cls?.name || '', classGrade: cls?.grade || '' }]);
                    setIsCreateModalOpen(false);
                    setCreateForm({ ...createForm, title: '', description: '', type: 'QUIZ', dueDate: '' });
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setCreateLoading(false);
                  }
                }}
                disabled={createLoading || !createForm.title || !createForm.dueDate}
                className="px-5 py-2.5 bg-purple-600 text-white font-medium hover:bg-purple-700 rounded-full transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {createLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
