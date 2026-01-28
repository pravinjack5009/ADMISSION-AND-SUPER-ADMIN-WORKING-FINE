import axios from '@/lib/axios';

export interface Staff {
    id: number;
    staffName: string;
    staffCode: string;
    designation: string;
    mobile: string;
    email: string;
    isActive: boolean;
}

export const staffService = {
    getAllStaff: () => axios.get<Staff[]>('/staff'),
    createStaff: (data: Partial<Staff>) => axios.post('/staff', data),
};
