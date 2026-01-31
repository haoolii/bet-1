import { prisma } from '@ks-game/db';
import { NotFoundError, InsufficientBalanceError, TransactionType } from '../types';

export class WalletService {
    /**
     * 取得錢包餘額
     */
    async getBalance(telegramId: string): Promise<{ balance: number; frozenBalance: number }> {
        const wallet = await prisma.wallet.findUnique({
            where: { telegramId },
        });

        if (!wallet) {
            throw new NotFoundError('錢包不存在');
        }

        return {
            balance: wallet.balance,
            frozenBalance: wallet.frozenBalance
        };
    }

    /**
     * 管理員調整餘額（增加）
     */
    async adminAddBalance(telegramId: string, amount: number, note?: string) {
        if (amount <= 0) {
            throw new Error('金額必須大於 0');
        }

        return this.createTransaction(telegramId, 'ADMIN_ADD', amount, note);
    }

    /**
     * 管理員調整餘額（扣除）
     */
    async adminDeductBalance(telegramId: string, amount: number, note?: string) {
        if (amount <= 0) {
            throw new Error('金額必須大於 0');
        }

        const { balance } = await this.getBalance(telegramId);
        if (balance < amount) {
            throw new InsufficientBalanceError();
        }

        return this.createTransaction(telegramId, 'ADMIN_DEDUCT', -amount, note);
    }

    /**
     * 凍結下注金額
     */
    async freezeForBet(telegramId: string, amount: number, gameId: string, tx?: any) {
        const { balance } = await this.getBalance(telegramId);
        if (balance < amount) {
            throw new InsufficientBalanceError();
        }

        const execute = async (client: any) => {
            // 更新錢包：減少餘額，增加凍結金額
            const wallet = await client.wallet.update({
                where: { telegramId },
                data: {
                    balance: { decrement: amount },
                    frozenBalance: { increment: amount },
                },
            });

            // 建立交易記錄
            const transaction = await client.transaction.create({
                data: {
                    telegramId,
                    type: 'BET',
                    amount: -amount,
                    balanceAfter: wallet.balance,
                    refId: gameId,
                    note: '下注凍結',
                },
            });

            return { wallet, transaction };
        };

        return tx ? execute(tx) : prisma.$transaction(execute);
    }

    /**
     * 結算下注（贏）
     * 獎金包含本金退回
     */
    async settleWin(telegramId: string, amount: number, winAmount: number, gameId: string, tx?: any) {
        const execute = async (client: any) => {
            // 更新錢包：減少凍結金額，增加餘額（本金+獎金）
            const wallet = await client.wallet.update({
                where: { telegramId },
                data: {
                    frozenBalance: { decrement: amount },
                    balance: { increment: winAmount },
                },
            });

            // 建立交易記錄
            const transaction = await client.transaction.create({
                data: {
                    telegramId,
                    type: 'WIN',
                    amount: winAmount,
                    balanceAfter: wallet.balance,
                    refId: gameId,
                },
            });

            return { wallet, transaction };
        };

        return tx ? execute(tx) : prisma.$transaction(execute);
    }

    /**
     * 結算下注（輸）
     */
    async settleLose(telegramId: string, amount: number, gameId: string, tx?: any) {
        const execute = async (client: any) => {
            // 更新錢包：減少凍結金額
            const wallet = await client.wallet.update({
                where: { telegramId },
                data: {
                    frozenBalance: { decrement: amount },
                },
            });

            // 建立交易記錄
            const transaction = await client.transaction.create({
                data: {
                    telegramId,
                    type: 'LOSE',
                    amount: -amount,
                    balanceAfter: wallet.balance,
                    refId: gameId,
                },
            });

            return { wallet, transaction };
        };

        return tx ? execute(tx) : prisma.$transaction(execute);
    }

    /**
     * 建立交易記錄（核心方法）
     * 所有金額變動都必須透過此方法
     */
    private async createTransaction(
        telegramId: string,
        type: TransactionType,
        amount: number,
        note?: string,
        refId?: string,
        tx?: any
    ) {
        const execute = async (client: any) => {
            // 更新錢包餘額
            const wallet = await client.wallet.update({
                where: { telegramId },
                data: {
                    balance: {
                        increment: amount,
                    },
                },
            });

            // 建立交易記錄
            const transaction = await client.transaction.create({
                data: {
                    telegramId,
                    type,
                    amount,
                    balanceAfter: wallet.balance,
                    refId,
                    note,
                },
            });

            return { wallet, transaction };
        };

        if (tx) {
            return execute(tx);
        }

        return prisma.$transaction(async (newTx: any) => {
            return execute(newTx);
        });
    }

    /**
     * 取得交易記錄
     */
    async getTransactions(telegramId: string, limit: number = 50) {
        return prisma.transaction.findMany({
            where: { telegramId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    /**
     * 取得所有交易記錄（管理員用）
     */
    async getAllTransactions(limit: number = 100) {
        return prisma.transaction.findMany({
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: {
                member: {
                    select: {
                        username: true,
                    },
                },
            },
        });
    }
}
