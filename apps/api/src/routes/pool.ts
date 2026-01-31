import { Router } from 'express';
import { PoolService } from '@ks-game/core';
import { prisma } from '@ks-game/db';

const router: Router = Router();
const poolService = new PoolService();

// 取得彩池狀態
router.get('/', async (req, res, next) => {
    try {
        const pool = await poolService.getPool();
        res.json(pool);
    } catch (error) {
        next(error);
    }
});

// 調整彩池
router.post('/adjust', async (req, res, next) => {
    try {
        const { amount } = req.body;
        const pool = await poolService.adjustPool(amount);
        res.json(pool);
    } catch (error) {
        next(error);
    }
});

// 初始化彩池
router.post('/initialize', async (req, res, next) => {
    try {
        const { amount } = req.body;
        const pool = await poolService.initializePool(amount);
        res.json(pool);
    } catch (error) {
        next(error);
    }
});

// 取得水錢記錄
router.get('/commissions', async (req, res, next) => {
    try {
        const records = await prisma.commissionRecord.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100,
            include: {
                member: {
                    select: {
                        username: true,
                    },
                },
            },
        });
        res.json(records);
    } catch (error) {
        next(error);
    }
});

export { router as poolRoutes };
