import axios from '@/lib/axios';

export const userAccessService = {
    generateStudentCredentials: (studentId: string) => axios.post(`/user-access/generate-student-credentials/${studentId}`),
    getStudentCredentials: (classId?: number, sectionId?: number) => axios.get(`/user-access/student-credentials`, { params: { classId, sectionId } }),
    resetPassword: (studentId: string) => axios.post(`/user-access/reset-password/${studentId}`)
};
