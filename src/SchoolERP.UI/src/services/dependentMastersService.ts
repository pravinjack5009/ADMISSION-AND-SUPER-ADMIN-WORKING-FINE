import axios from '@/lib/axios';

export const dependentMastersService = {
    // Class - Category Mapping
    getClassCategoryMappings: (academicYearId?: number) =>
        axios.get('/DependentMasters/class-category-mapping', { params: { academicYearId } }),

    addClassCategoryMapping: (data: any) =>
        axios.post('/DependentMasters/class-category-mapping', data),

    deleteClassCategoryMapping: (id: number) =>
        axios.delete(`/DependentMasters/class-category-mapping/${id}`),

    // Religion - Caste Category Mapping
    getReligionCasteMappings: () =>
        axios.get('/DependentMasters/religion-caste-mapping'),

    addReligionCasteMapping: (data: any) =>
        axios.post('/DependentMasters/religion-caste-mapping', data),

    deleteReligionCasteMapping: (id: number) =>
        axios.delete(`/DependentMasters/religion-caste-mapping/${id}`),

    // Class Working Days
    getClassWorkingDays: (academicYearId: number, classId?: number, sectionId?: number) =>
        axios.get('/DependentMasters/class-working-days', { params: { academicYearId, classId, sectionId } }),

    saveClassWorkingDays: (data: any) =>
        axios.post('/DependentMasters/class-working-days', data),

    saveClassWorkingDaysBulk: (data: any[]) =>
        axios.post('/DependentMasters/class-working-days/bulk', data),

    deleteClassWorkingDays: (id: number) =>
        axios.delete(`/DependentMasters/class-working-days/${id}`),
};
