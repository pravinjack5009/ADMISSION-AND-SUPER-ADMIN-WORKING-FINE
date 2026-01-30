import api from '@/lib/axios';

const BASE_URL = '/reports';

export interface ReportFilterRequest {
    academicYearId?: number;
    classId?: number;
    sectionId?: number;
    studentId?: string;
    fromDate?: string;
    toDate?: string;
    month?: number;
    year?: number;
}

export const reportService = {
    // 1. Admission Register
    getAdmissionRegister: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/admission-register`, filters);
        return response.data;
    },

    // 2-4. Certificates
    getCertificateData: async (studentId: string) => {
        const response = await api.get(`${BASE_URL}/certificate/${studentId}`);
        return response.data;
    },

    // 5. TC Report
    getTCReport: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/tc-report`, filters);
        return response.data;
    },

    // 6. Class Wise Details
    getClassWiseDetails: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/class-wise-details`, filters);
        return response.data;
    },

    // 7. Total Strength
    getTotalStrength: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/total-strength`, filters);
        return response.data;
    },

    // 8. Class Teacher Report
    getClassTeacherReport: async (academicYearId: number) => {
        const response = await api.get(`${BASE_URL}/class-teachers/${academicYearId}`);
        return response.data;
    },

    // 9. Student Attendance
    getStudentAttendance: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/student-attendance`, filters);
        return response.data;
    },

    // 10. 100% Attendance
    get100PercentAttendance: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/100-percent-attendance`, filters);
        return response.data;
    },

    // 11. Yearly Attendance
    getYearlyAttendance: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/yearly-attendance`, filters);
        return response.data;
    },

    // 12. Daily Attendance
    getDailyAttendance: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/daily-attendance`, filters);
        return response.data;
    },

    // 13. Birthdays
    getBirthdays: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/birthdays`, filters);
        return response.data;
    },

    // 14. Cancelled Admissions
    getCancelledAdmissions: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/admission-cancelled`, filters);
        return response.data;
    },

    // 15. Month End Report
    getMonthEndReport: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/month-end`, filters);
        return response.data;
    },

    // 16. Student Strength
    getStudentStrength: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/student-strength`, filters);
        return response.data;
    },

    // 17. Student Detailed
    getStudentDetailed: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/student-detailed`, filters);
        return response.data;
    },

    // 18. TC Issued
    getTCIssuedReport: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/tc-issued`, filters);
        return response.data;
    },

    // 19. Bonafide Issued
    getBonafideIssuedReport: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/bonafide-issued`, filters);
        return response.data;
    },

    // 20. Conduct Issued
    getConductIssuedReport: async (filters: ReportFilterRequest) => {
        const response = await api.post(`${BASE_URL}/conduct-issued`, filters);
        return response.data;
    },
};
