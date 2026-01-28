import axios from '@/lib/axios';

export interface ClassTeacherMapping {
    id?: number;
    academicYearId: number;
    classId: number;
    sectionId: number;
    staffId: number;
}

export interface SubjectTeacherMapping {
    id?: number;
    academicYearId: number;
    classId: number;
    sectionId: number;
    subjectId: number;
    staffId: number;
}

export const teacherMappingService = {
    // Class Teacher
    getClassTeachers: (academicYearId: number, classId?: number) =>
        axios.get(`/ClassTeacher?academicYearId=${academicYearId}${classId ? `&classId=${classId}` : ''}`),

    assignClassTeacher: (data: ClassTeacherMapping) =>
        axios.post('/ClassTeacher', data),

    removeClassTeacher: (id: number) =>
        axios.delete(`/ClassTeacher/${id}`),

    // Subject Teacher
    getSubjectTeachers: (academicYearId: number, classId?: number, sectionId?: number) =>
        axios.get(`/SubjectTeacherMapping?academicYearId=${academicYearId}${classId ? `&classId=${classId}` : ''}${sectionId ? `&sectionId=${sectionId}` : ''}`),

    assignSubjectTeacher: (data: SubjectTeacherMapping) =>
        axios.post('/SubjectTeacherMapping', data),

    removeSubjectTeacher: (id: number) =>
        axios.delete(`/SubjectTeacherMapping/${id}`),
};
