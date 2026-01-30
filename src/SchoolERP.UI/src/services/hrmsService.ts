import api from '../lib/axios';

// =======================
// INTERFACES
// =======================

export interface MasterDepartment {
    id: number;
    departmentName: string;
    isActive: boolean;
}

export interface MasterDesignation {
    id: number;
    designationName: string;
    departmentId?: number;
    isActive: boolean;
}

export interface HRMasterRole {
    id: number;
    roleName: string;
    isActive: boolean;
}

export interface MasterGender {
    id: number;
    genderName: string;
    isActive: boolean;
}

export interface MasterQualification {
    id: number;
    qualificationName: string;
    isActive: boolean;
}

export interface MasterEmploymentType {
    id: number;
    typeName: string;
    isActive: boolean;
}

export interface MasterLeaveType {
    id: number;
    leaveName: string;
    defaultDays: number;
    isActive: boolean;
}

// =======================
// SERVICE METHODS
// =======================

const hrmsService = {
    // Departments
    getDepartments: async () => {
        const response = await api.get('/hrms-masters/departments');
        return response.data;
    },
    createDepartment: async (data: any) => {
        const response = await api.post('/hrms-masters/departments', data);
        return response.data;
    },
    updateDepartment: async (id: number, data: any) => {
        const response = await api.put(`/hrms-masters/departments/${id}`, data);
        return response.data;
    },
    deleteDepartment: async (id: number) => {
        return await api.delete(`/hrms-masters/departments/${id}`);
    },

    // Designations
    getDesignations: async () => {
        const response = await api.get('/hrms-masters/designations');
        return response.data;
    },
    createDesignation: async (data: any) => {
        const response = await api.post('/hrms-masters/designations', data);
        return response.data;
    },
    updateDesignation: async (id: number, data: any) => {
        const response = await api.put(`/hrms-masters/designations/${id}`, data);
        return response.data;
    },
    deleteDesignation: async (id: number) => {
        return await api.delete(`/hrms-masters/designations/${id}`);
    },

    // Roles
    getRoles: async () => {
        const response = await api.get('/hrms-masters/roles');
        return response.data;
    },
    createRole: async (data: any) => {
        const response = await api.post('/hrms-masters/roles', data);
        return response.data;
    },
    updateRole: async (id: number, data: any) => {
        const response = await api.put(`/hrms-masters/roles/${id}`, data);
        return response.data;
    },
    deleteRole: async (id: number) => {
        return await api.delete(`/hrms-masters/roles/${id}`);
    },

    // Genders
    getGenders: async () => {
        const response = await api.get('/hrms-masters/genders');
        return response.data;
    },
    createGender: async (data: any) => {
        const response = await api.post('/hrms-masters/genders', data);
        return response.data;
    },
    deleteGender: async (id: number) => {
        return await api.delete(`/hrms-masters/genders/${id}`);
    },

    // Qualifications
    getQualifications: async () => {
        const response = await api.get('/hrms-masters/qualifications');
        return response.data;
    },
    createQualification: async (data: any) => {
        const response = await api.post('/hrms-masters/qualifications', data);
        return response.data;
    },
    deleteQualification: async (id: number) => {
        return await api.delete(`/hrms-masters/qualifications/${id}`);
    },

    // Employment Types
    getEmploymentTypes: async () => {
        const response = await api.get('/hrms-masters/employment-types');
        return response.data;
    },
    createEmploymentType: async (data: any) => {
        const response = await api.post('/hrms-masters/employment-types', data);
        return response.data;
    },
    deleteEmploymentType: async (id: number) => {
        return await api.delete(`/hrms-masters/employment-types/${id}`);
    },

    // Leave Types
    getLeaveTypes: async () => {
        const response = await api.get('/hrms-masters/leave-types');
        return response.data;
    },
    createLeaveType: async (data: any) => {
        const response = await api.post('/hrms-masters/leave-types', data);
        return response.data;
    },
    deleteLeaveType: async (id: number) => {
        return await api.delete(`/hrms-masters/leave-types/${id}`);
    },
};

export default hrmsService;
