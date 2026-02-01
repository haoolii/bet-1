import axios from 'axios';

const API_URL = process.env.VITE_API_URL || 'http://localhost:3001';
const isSandboxMode = process.env.SANDBOX_MODE === 'true';

export class SandboxMessageService {
    private static instance: SandboxMessageService;

    private constructor() { }

    static getInstance(): SandboxMessageService {
        if (!SandboxMessageService.instance) {
            SandboxMessageService.instance = new SandboxMessageService();
        }
        return SandboxMessageService.instance;
    }

    async sendMessage(chatId: string, text: string): Promise<void> {
        if (!isSandboxMode) {
            console.warn('[SandboxMessageService] Not in sandbox mode, message not sent');
            return;
        }

        try {
            await axios.post(`${API_URL}/api/sandbox/messages`, {
                chatId,
                text,
                timestamp: new Date().toISOString(),
            });
            console.log('[Sandbox] Message sent to sandbox app');
        } catch (error) {
            console.error('[SandboxMessageService] Failed to send message:', error);
        }
    }
}

export const sandboxMessageService = SandboxMessageService.getInstance();
