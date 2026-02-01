import { Router } from 'express';
import { prisma } from '@ks-game/db';
import { MemberService, WalletService, BetService } from '@ks-game/core';

const router: Router = Router();
const memberService = new MemberService();
const walletService = new WalletService();
const betService = new BetService();

// 生成虛擬用戶
router.post('/users/generate', async (req, res, next) => {
    try {
        const { count } = req.body;

        if (!count || count < 1 || count > 1000) {
            return res.status(400).json({ error: '用戶數量必須在 1-1000 之間' });
        }

        const users = [];
        for (let i = 0; i < count; i++) {
            const telegramId = `sandbox_${Date.now()}_${i}`;
            const username = `虛擬用戶${i + 1}`;

            await memberService.createMember(telegramId, username);
            users.push({ telegramId, username });
        }

        res.json({ success: true, count: users.length, users });
    } catch (error) {
        next(error);
    }
});

// 批量充值
router.post('/users/fund', async (req, res, next) => {
    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: '充值金額必須大於 0' });
        }

        const members = await prisma.member.findMany({
            where: {
                telegramId: {
                    startsWith: 'sandbox_',
                },
            },
        });

        for (const member of members) {
            await walletService.adminAddBalance(member.telegramId, amount, 'Sandbox 批量充值');
        }

        res.json({ success: true, count: members.length, amount });
    } catch (error) {
        next(error);
    }
});

// 批量下注
router.post('/bets/bulk', async (req, res, next) => {
    try {
        const { betType, minAmount, maxAmount, participationRate } = req.body;

        const members = await prisma.member.findMany({
            where: {
                telegramId: {
                    startsWith: 'sandbox_',
                },
                status: 'APPROVED',
            },
        });

        const participantCount = Math.floor(members.length * participationRate);
        const participants = members.slice(0, participantCount);

        let success = 0;
        let failed = 0;

        for (const member of participants) {
            try {
                const amount = Math.floor(Math.random() * (maxAmount - minAmount + 1)) + minAmount;
                await betService.placeBet(member.telegramId, betType, amount);
                success++;
            } catch (error) {
                console.error(`[Sandbox] Failed to place bet for ${member.telegramId}:`, error);
                failed++;
            }
        }

        res.json({
            success,
            failed,
            total: participants.length,
            betType,
        });
    } catch (error) {
        next(error);
    }
});

// 取得統計資訊
router.get('/stats', async (req, res, next) => {
    try {
        const userCount = await prisma.member.count({
            where: {
                telegramId: {
                    startsWith: 'sandbox_',
                },
            },
        });

        const wallets = await prisma.wallet.findMany({
            where: {
                member: {
                    telegramId: {
                        startsWith: 'sandbox_',
                    },
                },
            },
        });

        const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

        const currentGame = await prisma.gameRound.findFirst({
            orderBy: { startedAt: 'desc' },
        });

        const pool = await prisma.pool.findUnique({
            where: { id: 1 },
        });

        res.json({
            userCount,
            totalBalance,
            gameStatus: currentGame?.status || 'IDLE',
            poolBalance: pool?.balance || 0,
        });
    } catch (error) {
        next(error);
    }
});

// 重置 Sandbox
router.delete('/reset', async (req, res, next) => {
    try {
        // 刪除所有 sandbox 用戶及相關資料
        await prisma.member.deleteMany({
            where: {
                telegramId: {
                    startsWith: 'sandbox_',
                },
            },
        });

        res.json({ success: true, message: 'Sandbox 已重置' });
    } catch (error) {
        next(error);
    }
});

export { router as sandboxRoutes };
