/**
 * schoolAdminService.ts
 *
 * Real API calls for school-admin class/student management.
 * Backend base: /api/school-admin  (requires SCHOOL_ADMIN JWT)
 */

import apiClient from './apiClient';
import type { 
    SchoolDashboardData, 
    ClassCreatePayload, 
    TeacherCreatePayload, 
    TeacherStatus, 
    StudentCreatePayload, 
    StudentCreateResponse,
    SchoolProfile 
} from '../pages/school/schoolTypes';

// Backend wraps responses in { success, message, data }
function unwrap<T>(response: any): T {
    return response.data?.data ?? response.data;
}

export const schoolAdminService = {

    async getDashboard(): Promise<SchoolDashboardData> {
        const res = await apiClient.get('/school-admin/dashboard');
        return unwrap<SchoolDashboardData>(res);
    },

    async createClass(payload: ClassCreatePayload): Promise<SchoolDashboardData> {
        // Our backend actually returns SchoolClass from POST /classes.
        // Wait, the backend currently returns SchoolClass, but the frontend dashboard expects SchoolDashboardData!
        // The dashboard UI expects `const data = await schoolService.createClass(payload); setDashboard(data);`
        // We will call the backend createClass, then re-fetch the dashboard.
        const body: Record<string, any> = {
            name: payload.className,
            grade: payload.grade,
            academicYear: new Date().getFullYear().toString(),
            teacherId: payload.teacherId || null,
        };
        await apiClient.post('/school-admin/classes', body);
        return this.getDashboard();
    },

    async addTeacher(payload: TeacherCreatePayload): Promise<SchoolDashboardData> {
        const res = await apiClient.post('/school-admin/teachers', payload);
        return unwrap<SchoolDashboardData>(res);
    },

    async updateTeacherStatus(teacherId: string, status: TeacherStatus): Promise<SchoolDashboardData> {
        const res = await apiClient.put(`/school-admin/teachers/${teacherId}/status`, { status });
        return unwrap<SchoolDashboardData>(res);
    },

    async addStudent(payload: StudentCreatePayload): Promise<StudentCreateResponse> {
        const body = {
            fullName: payload.name,
            className: payload.className,
            birthYear: payload.birthYear,
        };
        const res = await apiClient.post('/school-admin/students', body);
        return unwrap<StudentCreateResponse>(res);
    },

    /** Creates a VNPay checkout for the school plan and sends the browser to VNPay. */
    async startSchoolCheckout(): Promise<void> {
        const res = await apiClient.post('/payments/vnpay/school-checkout');
        const paymentUrl: string | undefined = res.data?.data?.paymentUrl;
        if (!paymentUrl) {
            throw new Error('No payment URL returned.');
        }
        window.location.assign(paymentUrl);
    },

    async saveSchoolProfile(profile: SchoolProfile): Promise<SchoolDashboardData> {
        const res = await apiClient.put('/school-admin/school/profile', profile);
        return unwrap<SchoolDashboardData>(res);
    },

    async toggleAutoRenewal(autoRenewal: boolean): Promise<SchoolDashboardData> {
        const res = await apiClient.put('/school-admin/billing/auto-renewal', { autoRenewal });
        return unwrap<SchoolDashboardData>(res);
    },

    async removeAdmin(adminId: string): Promise<SchoolDashboardData> {
        const res = await apiClient.delete(`/school-admin/admins/${adminId}`);
        return unwrap<SchoolDashboardData>(res);
    },

    async resetMockData(): Promise<SchoolDashboardData> {
        return this.getDashboard();
    }
};

export default schoolAdminService;
