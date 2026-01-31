import { Router } from 'express';
import { prisma } from '@ks-game/db';

const router: Router = Router();

// 取得投注紀錄
router.get('/', async (req, res, next) => {
    try {
        const { telegramId, limit = 100 } = req.query;

        const bets = await prisma.bet.findMany({
            where: telegramId ? { telegramId: telegramId as string } : {},
            include: {
                member: {
                    select: {
                        username: true,
                    },
                },
                game: {
                    select: {
                        sum: true,
                        dice1: true,
                        dice2: true,
                        dice3: true,
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: Number(limit),
        });

        res.json(bets);
    } catch (error) {
        next(error);
    }
});

export { router as betRoutes };
