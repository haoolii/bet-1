import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
    baseURL: `${API_URL}/api/sandbox`,
    headers: {
        'x-api-key': import.meta.env.VITE_API_KEY || 'dev-api-key-change-this',
    },
});

export const sandboxApi = {
    generateUsers: (count: number) => api.post('/users/generate', { count }),
    fundUsers: (amount: number) => api.post('/users/fund', { amount }),
    bulkBet: (params: {
        betType: string;
        minAmount: number;
        maxAmount: number;
        participationRate: number;
    }) => api.post('/bets/bulk', params),
    getStats: () => api.get('/stats'),
    reset: () => api.delete('/reset'),
    getMessages: () => api.get('/messages'),
};

export default api;
