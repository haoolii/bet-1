import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        // 'X-API-Key': API_KEY, // This will be handled by interceptor
    },
});

// 請求攔截器：自動加入 API Key 或 Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
        config.headers['x-api-key'] = token;
    } else {
        const apiKey = import.meta.env.VITE_API_KEY;
        config.headers['x-api-key'] = apiKey;
    }
    return config;
});

// Members
export const getMembers = (status?: string) =>
    api.get('/members', { params: { status } });

export const approveMember = (telegramId: string) =>
    api.post(`/members/${telegramId}/approve`);

export const blockMember = (telegramId: string) =>
    api.post(`/members/${telegramId}/block`);

// Wallets
export const getWallet = (telegramId: string) =>
    api.get(`/wallets/${telegramId}`);

export const addBalance = (telegramId: string, amount: number, note?: string) =>
    api.post(`/wallets/${telegramId}/add`, { amount, note });

export const deductBalance = (telegramId: string, amount: number, note?: string) =>
    api.post(`/wallets/${telegramId}/deduct`, { amount, note });

export const getTransactions = (telegramId: string, limit?: number) =>
    api.get(`/wallets/${telegramId}/transactions`, { params: { limit } });

export const getAllTransactions = (limit?: number) =>
    api.get('/wallets/transactions/all', { params: { limit } });

// Games
export const getCurrentGame = () => api.get('/games/current');

export const getGameHistory = (limit?: number) =>
    api.get('/games/history/list', { params: { limit } });

export const getGameStats = (gameId: string) =>
    api.get(`/games/${gameId}/stats`);

// Pool
export const getPool = () => api.get('/pool');

export const adjustPool = (amount: number) =>
    api.post('/pool/adjust', { amount });

export const initializePool = (amount: number) =>
    api.post('/pool/initialize', { amount });

export const getCommissions = (limit?: number) =>
    api.get('/pool/commissions', { params: { limit } });

// Config
export const getConfig = () => api.get('/config');

export const updateConfig = (config: Record<string, string>) =>
    api.put('/config', config);

// Bets
export const getBets = (telegramId?: string, limit?: number) =>
    api.get('/bets', { params: { telegramId, limit } });

export default api;
