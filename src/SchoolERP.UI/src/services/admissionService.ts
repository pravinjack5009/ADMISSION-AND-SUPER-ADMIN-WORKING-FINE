import axios from '@/lib/axios';

export interface AdmissionFormDTO {
    studentId?: string;

    // Academic
    academicYearId: number;
    classId: number;
    sectionId: number;
    rollNo?: number;
    enrollmentDate?: string;

    // Student
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: string;
    mobile: string;
    email: string;
    studentPhotoUrl?: string;

    // Parents
    fatherName: string;
    motherName: string;

    // Social
    religionId?: number;
    casteCategoryId?: number;
    casteId?: number;
    studentCategoryId?: number;
    feeConcessionId?: number;

    // Workflow
    admissionStatus: number; // 0=Draft, 1=Submitted

    documents: StudentDocument[];
}

export interface StudentDocument {
    documentTypeId: number;
    documentPath: string;
    isVerified: boolean;
}

export const admissionService = {
    // Save (Draft/Submit)
    saveAdmission: (data: Partial<AdmissionFormDTO>) => axios.post('/StudentAdmission/save', data),

    // Upload File
    uploadDocument: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return axios.post('/StudentAdmission/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    // Get Admission details
    getAdmission: (id: string) => axios.get<AdmissionFormDTO>(`/StudentAdmission/${id}`),

    // Get List of Students
    getStudents: (params?: any) => axios.get('/StudentAdmission', { params }).then(res => res.data),

    // Get Concessions (Metadata)
    // Assuming we might add GetFeeConcessions later or use a generic one. 
    // For now, I'll assume we can use generic or just leave empty stub.
    // getConcessions: () => axios.get('/Masters/concessions'), // If needed
};
