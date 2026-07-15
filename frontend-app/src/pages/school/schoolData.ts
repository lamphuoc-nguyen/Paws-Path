import type { SchoolDashboardData } from "./schoolTypes";

export const defaultSchoolDashboardData: SchoolDashboardData = {
    profile: {
        id: "school-001",
        schoolName: "FPT University",
        schoolEmail: "contact@fpt.edu.vn",
        schoolAddress: "Ho Chi Minh City",
        contactPerson: "President of FPT University",
        phone: "0123 456 789",
    },

    billing: {
        currentPlan: "SCHOOL",
        status: "Active",
        nextRenewal: "05/12/2027",
        autoRenewal: true,
    },

    stats: {
        totalStudents: 482,
        totalClasses: 16,
        activeReports: 128,
        averageInteractionHours: "3.4h",
        taskCompletionRate: 68,
        mostActiveClass: "4A",
    },

    gradeGroups: [
        {
            grade: "GRADE 6",
            classes: [
                {
                    id: "class-6a",
                    name: "Class 6A",
                    grade: "GRADE 6",
                    teacherId: "teacher-lan",
                    studentCount: 34,
                },
                {
                    id: "class-6b",
                    name: "Class 6B",
                    grade: "GRADE 6",
                    teacherId: "teacher-james",
                    studentCount: 32,
                },
                {
                    id: "class-6c",
                    name: "Class 6C",
                    grade: "GRADE 6",
                    teacherId: "teacher-daniel",
                    studentCount: 30,
                },
            ],
        },
        {
            grade: "GRADE 7",
            classes: [
                {
                    id: "class-7a",
                    name: "Class 7A",
                    grade: "GRADE 7",
                    teacherId: "teacher-lan",
                    studentCount: 35,
                },
            ],
        },
        {
            grade: "GRADE 8",
            classes: [
                {
                    id: "class-8b",
                    name: "Class 8B",
                    grade: "GRADE 8",
                    teacherId: "teacher-james",
                    studentCount: 33,
                },
                {
                    id: "class-8c",
                    name: "Class 8C",
                    grade: "GRADE 8",
                    teacherId: "teacher-daniel",
                    studentCount: 31,
                },
            ],
        },
        {
            grade: "GRADE 9",
            classes: [
                {
                    id: "class-9a",
                    name: "Class 9A",
                    grade: "GRADE 9",
                    teacherId: "teacher-lan",
                    studentCount: 29,
                },
                {
                    id: "class-9c",
                    name: "Class 9C",
                    grade: "GRADE 9",
                    teacherId: "teacher-daniel",
                    studentCount: 27,
                },
            ],
        },
    ],

    teachers: [
        {
            id: "teacher-lan",
            name: "Nguyen Thi Lan",
            email: "lan.nguyen@fe.edu.vn",
            assigned: "Geography – 8A, 9B, 9A",
            status: "Active",
        },
        {
            id: "teacher-james",
            name: "James Wilson",
            email: "wilson.james@fe.edu.vn",
            assigned: "Geography – 8B",
            status: "Active",
        },
        {
            id: "teacher-daniel",
            name: "Daniel Carter",
            email: "carter.daniel@fe.edu.vn",
            assigned: "Geography – 7C",
            status: "Active",
        },
        {
            id: "teacher-duc",
            name: "Pham Minh Duc",
            email: "duc.pham@fe.edu.vn",
            assigned: "Geography – 6A",
            status: "Not Activated",
        },
    ],

    students: [
        {
            id: "student-001",
            name: "Nguyen Cong Son",
            username: "sonnc",
            className: "6A",
            linkedParent: "Hoang Cuc Phuong",
            recentActivity: "2 hours ago",
            status: "Active",
        },
        {
            id: "student-002",
            name: "Ngo Trong Phuc",
            username: "phucnt",
            className: "7A",
            linkedParent: "Le Thi Bich Loan",
            recentActivity: "Yesterday",
            status: "Active",
        },
        {
            id: "student-003",
            name: "Vo Quoc Gia Bao",
            username: "baovqg",
            className: "8A",
            linkedParent: "Phan Mai Chi",
            recentActivity: "5 days ago",
            status: "Active",
        },
        {
            id: "student-004",
            name: "Nguyen Tuan Minh",
            username: "minhnt",
            className: "8B",
            linkedParent: "Truong Tung Chinh",
            recentActivity: "3 days ago",
            status: "Active",
        },
        {
            id: "student-005",
            name: "Mai Quang Tuyen",
            username: "tuyenmq",
            className: "9A",
            linkedParent: "Nguyen Ngoc My Ha",
            recentActivity: "1 day ago",
            status: "Active",
        },
    ],

    admins: [
        {
            id: "admin-owner",
            fullName: "President of FPT University",
            email: "president.fpt@fpt.edu.vn",
            role: "Owner",
            removable: false,
        },
        {
            id: "admin-accountant",
            fullName: "Bach Thi Mai",
            email: "maibach.accountant@fpt.edu.vn",
            role: "Accountant",
            removable: true,
        },
    ],

    recentClassAccounts: [
        {
            id: "row-1",
            fullName: "Nguyen Van B",
            role: "student",
            parentLinkCode: "PP-6D-034",
        },
        {
            id: "row-2",
            fullName: "Nguyen Van B",
            role: "Student",
            parentLinkCode: "PP-6D-034",
        },
        {
            id: "row-3",
            fullName: "Nguyen Van B",
            role: "Student",
            parentLinkCode: "PP-6D-034",
        },
        {
            id: "row-4",
            fullName: "Nguyen Van B",
            role: "Student",
            parentLinkCode: "PP-6D-034",
        },
    ],

};
export const topClasses: [string, string, string][] = [
    ["Class 6A", "Teacher: Nguyen Thi Lan", "92%"],
    ["Class 8B", "Teacher: James Wilson", "87%"],
    ["Class 9A", "Teacher: Nguyen Thi Lan", "82%"],
    ["Class 7A", "Teacher: Daniel Carter", "76%"],
];