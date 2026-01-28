
import axios from '@/lib/axios';

// API Definition for Common Masters
// Routes match API: api/Masters/[category, religion, caste, etc.]

export const mastersService = {
    // Categories
    getCategories: () => axios.get('/masters/categories'),
    addCategory: (data: any) => axios.post('/masters/categories', data),
    updateCategory: (id: number, data: any) => axios.put(`/masters/categories/${id}`, data),
    deleteCategory: (id: number) => axios.delete(`/masters/categories/${id}`),

    // Religions
    getReligions: () => axios.get('/masters/religions'),
    addReligion: (data: any) => axios.post('/masters/religions', data),
    updateReligion: (id: number, data: any) => axios.put(`/masters/religions/${id}`, data),
    deleteReligion: (id: number) => axios.delete(`/masters/religions/${id}`),

    // Castes
    getCastes: () => axios.get('/masters/castes'),
    addCaste: (data: any) => axios.post('/masters/castes', data),
    updateCaste: (id: number, data: any) => axios.put(`/masters/castes/${id}`, data),
    deleteCaste: (id: number) => axios.delete(`/masters/castes/${id}`),

    // Caste Categories
    getCasteCategories: () => axios.get('/masters/caste-categories'),
    addCasteCategory: (data: any) => axios.post('/masters/caste-categories', data),
    updateCasteCategory: (id: number, data: any) => axios.put(`/masters/caste-categories/${id}`, data),
    deleteCasteCategory: (id: number) => axios.delete(`/masters/caste-categories/${id}`),

    // Documents
    getDocuments: () => axios.get('/masters/documents'),
    addDocument: (data: any) => axios.post('/masters/documents', data),
    updateDocument: (id: number, data: any) => axios.put(`/masters/documents/${id}`, data),
    deleteDocument: (id: number) => axios.delete(`/masters/documents/${id}`),

    // References
    getReferences: () => axios.get('/masters/references'),
    addReference: (data: any) => axios.post('/masters/references', data),
    updateReference: (id: number, data: any) => axios.put(`/masters/references/${id}`, data),
    deleteReference: (id: number) => axios.delete(`/masters/references/${id}`),

    // Sources
    getSources: () => axios.get('/masters/sources'),
    addSource: (data: any) => axios.post('/masters/sources', data),
    updateSource: (id: number, data: any) => axios.put(`/masters/sources/${id}`, data),
    deleteSource: (id: number) => axios.delete(`/masters/sources/${id}`),
};
