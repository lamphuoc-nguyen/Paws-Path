export type SchoolTab =
    | "dashboard"
    | "courses"
    | "teachers"
    | "students"
    | "subscription"
    | "profile";

export type CourseView =
    | "list"
    | "create-step-1"
    | "create-step-2"
    | "create-step-3";

export type TeacherStatus = "Active" | "Not Activated";

export type SchoolClass = {
    id: string;
    name: string;
    grade: string;
    teacherId: string;
    studentCount: number;
};

export type GradeGroup = {
    grade: string;
    classes: SchoolClass[];
};

export type SchoolTeacher = {
    id: string;
    name: string;
    email: string;
    assigned: string;
    status: TeacherStatus;
};

export type SchoolStudent = {
    id: string;
    name: string;
    username: string;
    className: string;
    linkedParent: string;
    recentActivity: string;
    status: "Active" | "Inactive";
};

export type SchoolProfile = {
    id: string;
    schoolName: string;
    schoolEmail: string;
    schoolAddress: string;
    contactPerson: string;
    phone: string;
};

export type SchoolAdmin = {
    id: string;
    fullName: string;
    email: string;
    role: string;
    removable: boolean;
};

export type SchoolBilling = {
    currentPlan: "SCHOOL";
    /** "Not Activated" until the school plan is paid through VNPay */
    status: "Active" | "Not Activated";
    /** ISO date the paid period ends; empty when there is no active plan */
    nextRenewal: string;
    autoRenewal: boolean;
};

export type SchoolStats = {
    totalStudents: number;
    totalClasses: number;
    activeReports: number;
    averageInteractionHours: string;
    taskCompletionRate: number;
    mostActiveClass: string;
};

export type ClassAccountRow = {
    id: string;
    fullName: string;
    role: "student" | "Student";
    parentLinkCode: string;
};

export type ClassCreatePayload = {
    grade: string;
    className: string;
    teacherId: string;
};

export type TeacherCreatePayload = {
    name: string;
    email: string;
    assigned: string;
};

export type StudentCreatePayload = {
    name: string;
    className: string;
    birthYear: number;
    linkedParent: string;
};

export type StudentCreateResponse = {
    student: {
        username: string;
        temporaryPassword?: string;
    };
    dashboard: SchoolDashboardData;
};

export type SchoolDashboardData = {
    profile: SchoolProfile;
    billing: SchoolBilling;
    stats: SchoolStats;
    gradeGroups: GradeGroup[];
    teachers: SchoolTeacher[];
    students: SchoolStudent[];
    admins: SchoolAdmin[];
    recentClassAccounts: ClassAccountRow[];
};
