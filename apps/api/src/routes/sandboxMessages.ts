import { Router } from 'express';

const router: Router = Router();

// 儲存 Sandbox 訊息
const messages: any[] = [];

// 接收 Bot 訊息
router.post('/messages', async (req, res, next) => {
    try {
        const { chatId, text, timestamp } = req.body;

        const message = {
            id: Date.now().toString(),
            chatId,
            text,
            timestamp: timestamp || new Date().toISOString(),
        };

        messages.push(message);

        // 只保留最近 100 條訊息
        if (messages.length > 100) {
            messages.shift();
        }

        res.json({ success: true, message });
    } catch (error) {
        next(error);
    }
});

// 取得訊息列表
router.get('/messages', async (req, res, next) => {
    try {
        res.json(messages);
    } catch (error) {
        next(error);
    }
});

// 清空訊息
router.delete('/messages', async (req, res, next) => {
    try {
        messages.length = 0;
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});

export { router as sandboxMessagesRoutes };
