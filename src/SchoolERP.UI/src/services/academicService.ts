
import axios from '@/lib/axios';

// API Definition for Academic Years and Classes
// Routes match API: api/Academic/[years, classes, etc.]

export const academicService = {
    // Academic Years
    getAcademicYears: () => axios.get('/academic/years'),
    createAcademicYear: (data: any) => axios.post('/academic/years', data),
    updateAcademicYear: (id: number, data: any) => axios.put(`/academic/years/${id}`, data),
    deleteAcademicYear: (id: number) => axios.delete(`/academic/years/${id}`),

    // Classes
    getClasses: () => axios.get('/academic/classes'),
    createClass: (data: any) => axios.post('/academic/classes', data),
    updateClass: (id: number, data: any) => axios.put(`/academic/classes/${id}`, data),
    deleteClass: (id: number) => axios.delete(`/academic/classes/${id}`),

    // Sections
    addSection: (classId: number, data: any) => axios.post(`/academic/classes/${classId}/sections`, data),
    deleteSection: (id: number) => axios.delete(`/academic/sections/${id}`),
};
