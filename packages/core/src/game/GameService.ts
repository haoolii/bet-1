import { prisma } from '@ks-game/db';
import { NotFoundError, GameStateError, GameStatus } from '../types';
import { PoolService } from '../pool/PoolService';

const poolService = new PoolService();

export class GameService {
    /**
     * 建立新遊戲回合
     */
    async createGame() {
        const poolBalance = await poolService.getBalance();

        const game = await prisma.gameRound.create({
            data: {
                status: 'BETTING_OPEN',
                poolAmount: poolBalance,
            },
        });

        return game;
    }

    /**
     * 取得當前遊戲
     */
    async getCurrentGame() {
        const game = await prisma.gameRound.findFirst({
            where: {
                status: {
                    not: 'REST',
                },
                endedAt: null,
            },
            orderBy: { startedAt: 'desc' },
            include: {
                bets: {
                    include: {
                        member: {
                            select: {
                                username: true,
                            },
                        },
                    },
                },
            },
        });

        return game;
    }

    /**
     * 取得遊戲詳情
     */
    async getGame(gameId: string) {
        const game = await prisma.gameRound.findUnique({
            where: { id: gameId },
            include: {
                bets: {
                    include: {
                        member: {
                            select: {
                                username: true,
                            },
                        },
                    },
                },
            },
        });

        if (!game) {
            throw new NotFoundError('遊戲不存在');
        }

        return game;
    }

    /**
     * 更新遊戲狀態
     */
    async updateGameStatus(gameId: string, status: GameStatus, tx?: any) {
        const client = tx || prisma;
        return client.gameRound.update({
            where: { id: gameId },
            data: { status },
        });
    }

    /**
     * 記錄骰子結果
     */
    async recordDiceResults(gameId: string, dice1: number, dice2: number, dice3: number, tx?: any) {
        const sum = dice1 + dice2 + dice3;
        const client = tx || prisma;

        return client.gameRound.update({
            where: { id: gameId },
            data: {
                dice1,
                dice2,
                dice3,
                sum,
            },
        });
    }

    /**
     * 結束遊戲
     */
    async endGame(gameId: string, tx?: any) {
        const client = tx || prisma;
        return client.gameRound.update({
            where: { id: gameId },
            data: {
                endedAt: new Date(),
            },
        });
    }

    /**
     * 取得遊戲歷史
     */
    async getGameHistory(limit: number = 20) {
        return prisma.gameRound.findMany({
            where: {
                endedAt: {
                    not: null,
                },
            },
            orderBy: { endedAt: 'desc' },
            take: limit,
            include: {
                bets: {
                    select: {
                        amount: true,
                        result: true,
                        winAmount: true,
                    },
                },
            },
        });
    }

    /**
     * 取得遊戲統計
     */
    async getGameStats(gameId: string) {
        const game = await this.getGame(gameId);

        const totalBets = game.bets.length;
        const totalBetAmount = game.bets.reduce((sum: number, bet: any) => sum + bet.amount, 0);
        const totalWinAmount = game.bets
            .filter((bet: any) => bet.result === 'WIN')
            .reduce((sum: number, bet: any) => sum + (bet.winAmount || 0), 0);

        return {
            totalBets,
            totalBetAmount,
            totalWinAmount,
            profit: totalBetAmount - totalWinAmount,
        };
    }
}
