
import axios from '@/lib/axios';

// API Definition for Student Search and Profile
// Routes match API: api/Student/[search, {id}]

export const studentService = {
    searchStudents: (params: { query?: string, academicYearId?: number, classId?: number, sectionId?: number }) =>
        axios.get('/student/search', { params }),
    getStudentProfile: (id: string) => axios.get(`/student/${id}`),
};
