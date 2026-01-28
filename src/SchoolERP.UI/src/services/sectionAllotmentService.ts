import axios from '@/lib/axios';

export interface AllocateRequest {
    classId: number;
    sectionId: number;
    studentIds: string[];
}

export interface ChangeSectionRequest {
    studentId: string;
    newSectionId: number;
}

export interface PromotionRequest {
    studentIds: string[];
    targetAcademicYearId: number;
    targetAcademicYearName: string;
    targetClassId: number;
    targetClassName: string;
}

export interface RollNumberRequest {
    academicYearId: number;
    classId: number;
    sectionId: number;
}

export const sectionAllotmentService = {
    // 1. Bulk Allocate
    allocateSection: (data: AllocateRequest) =>
        axios.post('/SectionAllotment/allocate', data),

    // 2. Change Section
    changeSection: (data: ChangeSectionRequest) =>
        axios.post('/SectionAllotment/change-section', data),

    // 3. Unallocate
    unallocateSection: (studentIds: string[]) =>
        axios.post('/SectionAllotment/unallocate', studentIds),

    // 4. Promote
    promoteStudents: (data: PromotionRequest) =>
        axios.post('/SectionAllotment/promote', data),

    // 5. Year Loss (Can use promote endpoint with same class, or separate logic if controller handles same class differently)
    // Controller "Promote" sets fields explicitly. If we pass same class, it works as Year Loss effectively (retains in same class next year).
    // Let's use promote for both but semantic naming helper is good.
    recordYearLoss: (data: PromotionRequest) =>
        axios.post('/SectionAllotment/promote', data), // Using same endpoint logic for now

    // 6. Roll Numbers
    autoGenerateRollNumbers: (data: RollNumberRequest) =>
        axios.post('/SectionAllotment/auto-roll-numbers', data),
};
