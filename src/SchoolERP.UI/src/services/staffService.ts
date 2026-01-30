import api from '../lib/axios';

const staffService = {
    // Register new staff
    register: async (data: any) => {
        const response = await api.post('/staff/register', data);
        return response.data;
    },

    // Get all staff list
    getAllStaff: async () => {
        const response = await api.get('/staff');
        return response.data;
    },

    // Get single staff by ID
    getStaffById: async (id: number) => {
        const response = await api.get(`/staff/${id}`);
        return response.data;
    },

    // Generate next employee code
    generateCode: async () => {
        const response = await api.get('/staff/generate-code');
        return response.data.code; // Assuming API returns object { code: "EMP-..." }
    },

    // Upload document/photo
    uploadFile: async (file: File, type: 'photo' | 'document') => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post(`/staff/upload-document?type=${type}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.dbPath; // Returns relative path
    }
};

export default staffService;
