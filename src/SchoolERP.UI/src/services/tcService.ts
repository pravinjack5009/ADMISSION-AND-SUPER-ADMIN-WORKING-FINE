import api from '@/lib/axios';

export interface TCRequestModel {
    studentId: string;
    tcNumber: string;
    dateOfApplication: string;
    dateOfIssue: string;
    reasonForLeaving: string;
    conduct: string;
    lastClassStudied?: string;
    isPromoted: boolean;
    duesCleared: boolean;
    remarks?: string;
}

export interface TeacherCandidate {
    id: number;
    // ...
}

export const tcService = {
    // Get History
    getHistory: async () => {
        const response = await api.get('/StudentTC/history');
        return response.data;
    },

    // Get Next TC Number
    getNextTCNumber: async () => {
        const response = await api.get('/StudentTC/next-number');
        return response.data.tcNumber;
    },

    // Generate TC
    generateTC: async (data: TCRequestModel) => {
        const response = await api.post('/StudentTC/generate', data);
        return response.data;
    }
};
