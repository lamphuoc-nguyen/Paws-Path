import apiClient from './apiClient';
const api = apiClient;

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  username: string | null;
  role: string;
  assignedClasses?: string;
  subject?: string;
  phone?: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: string;
  academicYear: string;
  studentCount?: number;
  progress?: number;
}

export interface SchoolStudent {
  id: string;
  fullName: string;
  username: string;
  birthYear?: number;
  role?: string;
  grade?: string;
  progress?: number;
  status?: string;
  recentActivity?: string;
  avatar?: string;
  // Raw backend fields (nested)
  student?: {
    id: string;
    username?: string;
    email?: string;
    profile?: { fullName?: string };
  };
}

export interface ClassSession {
  id: string;
  classId: string;
  status: 'ACTIVE' | 'PAUSED' | 'ENDED';
  isPresentationMode: boolean;
  startedAt: string;
  endedAt?: string;
  updatedAt: string;
}

export interface StudentEarthActivity {
  id: string;
  sessionId: string;
  studentId: string;
  actionType: string;
  targetSlug?: string;
  occurredAt: string;
}

export interface Homework {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description?: string;
  type: 'QUIZ' | 'EXPLORE';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  status: 'PENDING' | 'SUBMITTED' | 'GRADED';
  score?: number;
  submittedAt?: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  classId: string;
  teacherId: string;
  date: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  attendanceId: string;
  studentId: string;
  status: 'PRESENT' | 'ABSENT_EXCUSED' | 'ABSENT_UNEXCUSED';
}

export interface TeacherFeedback {
  id: string;
  teacherId: string;
  studentId: string;
  classId: string;
  type: 'KUDOS' | 'REMINDER';
  message: string;
  createdAt: string;
}

export interface AttendanceSubmitRequest {
  date: string;
  students: Array<{
    studentId: string;
    status: 'PRESENT' | 'ABSENT_EXCUSED' | 'ABSENT_UNEXCUSED';
  }>;
}

export interface HomeworkCreateRequest {
  title: string;
  description?: string;
  type: 'QUIZ' | 'EXPLORE';
  dueDate: string;
}

export interface FeedbackSendRequest {
  type: 'KUDOS' | 'REMINDER';
  message: string;
}

export const teacherService = {
  // ─── Profile ─────────────────────────────────────────────────────
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/users/me');
    // Handle both response formats: {data} or {data: {data}}
    return response.data.data || response.data;
  },

  // ─── Classes ─────────────────────────────────────────────────────
  getClasses: async (): Promise<SchoolClass[]> => {
    const response = await api.get('/teacher/classes');
    return response.data.data || response.data;
  },

  getClassById: async (classId: string): Promise<SchoolClass> => {
    const response = await api.get(`/teacher/classes/${classId}`);
    return response.data.data || response.data;
  },

  getStudentsInClass: async (classId: string): Promise<SchoolStudent[]> => {
    const response = await api.get(`/teacher/classes/${classId}/students`);
    const raw: any[] = response.data.data || response.data;
    // Map nested backend entity to flat frontend interface
    return raw.map((item: any) => ({
      id: item.student?.id ?? item.id,
      fullName: item.student?.profile?.fullName ?? item.student?.email ?? item.fullName ?? 'Unknown',
      username: item.student?.username ?? item.username ?? '',
      birthYear: item.student?.profile?.birthYear ?? item.birthYear,
      status: item.status ?? 'PENDING',
      grade: item.schoolClass?.grade ?? item.grade,
      progress: item.progress ?? 0,
      recentActivity: item.recentActivity,
    }));
  },

  // ─── Live Sessions ───────────────────────────────────────────────
  startSession: async (classId: string): Promise<ClassSession> => {
    const response = await api.post(`/teacher/classes/${classId}/sessions/start`);
    return response.data.data || response.data;
  },

  endSession: async (classId: string): Promise<void> => {
    await api.post(`/teacher/classes/${classId}/sessions/end`);
  },

  getActiveSession: async (classId: string): Promise<ClassSession | null> => {
    try {
      const response = await api.get(`/teacher/classes/${classId}/sessions/active`);
      return response.data.data || response.data;
    } catch (error) {
      return null;
    }
  },

  // ─── Student Earth Activities (3D Map Monitoring) ────────────────
  getStudentActivities: async (sessionId: string): Promise<StudentEarthActivity[]> => {
    const response = await api.get(`/teacher/sessions/${sessionId}/activities`);
    return response.data.data || response.data;
  },

  getClassActivities: async (classId: string, limit?: number): Promise<StudentEarthActivity[]> => {
    const response = await api.get(`/teacher/classes/${classId}/activities`, {
      params: { limit }
    });
    return response.data.data || response.data;
  },

  // ─── Attendance ──────────────────────────────────────────────────
  submitAttendance: async (classId: string, request: AttendanceSubmitRequest): Promise<void> => {
    await api.post(`/teacher/classes/${classId}/attendances`, request);
  },

  getAttendances: async (classId: string): Promise<Attendance[]> => {
    const response = await api.get(`/teacher/classes/${classId}/attendances`);
    return response.data.data || response.data;
  },

  getAttendanceRecords: async (attendanceId: string): Promise<AttendanceRecord[]> => {
    const response = await api.get(`/teacher/attendances/${attendanceId}/records`);
    return response.data.data || response.data;
  },

  // ─── Homework ────────────────────────────────────────────────────
  getHomeworksInClass: async (classId: string): Promise<Homework[]> => {
    const response = await api.get(`/teacher/classes/${classId}/homeworks`);
    return response.data.data || response.data;
  },

  createHomework: async (classId: string, request: HomeworkCreateRequest): Promise<Homework> => {
    const response = await api.post(`/teacher/classes/${classId}/homeworks`, request);
    return response.data.data || response.data;
  },

  getHomeworkSubmissions: async (classId: string, homeworkId: string): Promise<HomeworkSubmission[]> => {
    const response = await api.get(`/teacher/classes/${classId}/homeworks/${homeworkId}/submissions`);
    return response.data.data || response.data;
  },

  // ─── Feedback ────────────────────────────────────────────────────
  sendFeedback: async (studentId: string, request: FeedbackSendRequest): Promise<TeacherFeedback> => {
    const response = await api.post(`/teacher/students/${studentId}/feedbacks`, request);
    return response.data.data || response.data;
  },

  getFeedbacksForStudent: async (studentId: string): Promise<TeacherFeedback[]> => {
    const response = await api.get(`/teacher/students/${studentId}/feedbacks`);
    return response.data.data || response.data;
  },

  // ─── Dashboard Stats ─────────────────────────────────────────────
  getDashboardStats: async (): Promise<{
    attentionCount: number;
    activeAssignments: number;
    avgInteractionHours: number;
    classesCount: number;
    totalStudents: number;
  }> => {
    const response = await api.get('/teacher/dashboard/stats');
    return response.data.data || response.data;
  },
};

export default teacherService;