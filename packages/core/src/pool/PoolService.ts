import { prisma } from '@ks-game/db';
import { NotFoundError, ValidationError } from '../types';

export class PoolService {
    /**
     * 初始化彩池
     */
    async initializePool(initialAmount: number) {
        const existing = await prisma.pool.findUnique({
            where: { id: 1 },
        });

        if (existing) {
            throw new ValidationError('彩池已存在');
        }

        return prisma.pool.create({
            data: {
                id: 1,
                balance: initialAmount,
            },
        });
    }

    /**
     * 取得彩池完整資料
     */
    async getPool() {
        const pool = await prisma.pool.findUnique({
            where: { id: 1 },
        });

        if (!pool) {
            throw new NotFoundError('彩池不存在，請先初始化');
        }

        return pool;
    }

    /**
     * 取得彩池餘額
     */
    async getBalance(): Promise<number> {
        const pool = await this.getPool();
        return pool.balance;
    }

    /**
     * 增加彩池（用戶下注時）
     */
    async addToPool(amount: number, tx?: any) {
        const client = tx || prisma;
        return client.pool.update({
            where: { id: 1 },
            data: {
                balance: {
                    increment: amount,
                },
            },
        });
    }

    /**
     * 增加水錢收入
     */
    async addCommission(amount: number, tx?: any) {
        if (amount <= 0) return;

        const client = tx || prisma;
        return client.pool.update({
            where: { id: 1 },
            data: {
                totalCommission: {
                    increment: amount,
                },
            },
        });
    }

    /**
     * 從彩池扣除（用戶贏錢時）
     */
    async deductFromPool(amount: number, tx?: any) {
        const balance = await this.getBalance();

        if (balance < amount) {
            throw new ValidationError('彩池餘額不足');
        }

        const client = tx || prisma;
        return client.pool.update({
            where: { id: 1 },
            data: {
                balance: {
                    decrement: amount,
                },
            },
        });
    }

    /**
     * 檢查彩池是否足夠開盤
     */
    async canStartGame(minimumBalance: number = 1000): Promise<boolean> {
        const balance = await this.getBalance();
        return balance >= minimumBalance;
    }

    /**
     * 管理員調整彩池
     */
    async adjustPool(amount: number, tx?: any) {
        const client = tx || prisma;
        return client.pool.update({
            where: { id: 1 },
            data: {
                balance: {
                    increment: amount,
                },
            },
        });
    }
}
