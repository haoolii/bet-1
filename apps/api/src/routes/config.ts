import { Router } from 'express';
import { prisma } from '@ks-game/db';

const router: Router = Router();

// 取得所有設定
router.get('/', async (req, res, next) => {
    try {
        const configs = await prisma.config.findMany();
        const configObj = configs.reduce((acc, config) => {
            acc[config.key] = config.value;
            return acc;
        }, {} as Record<string, string>);
        res.json(configObj);
    } catch (error) {
        next(error);
    }
});

// 更新設定
router.put('/', async (req, res, next) => {
    try {
        const updates = req.body;

        for (const [key, value] of Object.entries(updates)) {
            await prisma.config.upsert({
                where: { key },
                update: { value: `${value}` },
                create: { key, value: `${value}` },
            });
        }

        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});

export { router as configRoutes };
