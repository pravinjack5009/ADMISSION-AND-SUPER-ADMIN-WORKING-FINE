import axios from '@/lib/axios';

export interface Subject {
    id: number;
    subjectName: string;
    subjectCode: string;
    isActive: boolean;
}

export const subjectService = {
    getAllSubjects: () => axios.get<Subject[]>('/subject'),
    createSubject: (data: Partial<Subject>) => axios.post('/subject', data),
};
