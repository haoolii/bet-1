import { prisma } from '@ks-game/db';
import { ValidationError, InsufficientBalanceError, GameStateError } from '../types';
import { WalletService } from '../wallet/WalletService';
import { PoolService } from '../pool/PoolService';
import { MemberService } from '../member/MemberService';
import { GameService } from './GameService';

const walletService = new WalletService();
const poolService = new PoolService();
const memberService = new MemberService();
const gameService = new GameService();

export class BetService {
    /**
     * 下注
     */
    async placeBet(telegramId: string, betType: string, amount: number) {
        // 1. 檢查用戶狀態
        const canPlay = await memberService.canPlay(telegramId);
        if (!canPlay) {
            throw new ValidationError('您尚未通過審核或已被停權');
        }

        // 2. 檢查遊戲狀態
        const currentGame = await gameService.getCurrentGame();
        if (!currentGame) {
            throw new GameStateError('目前沒有進行中的遊戲');
        }

        if (currentGame.status !== 'BETTING_OPEN' && currentGame.status !== 'BETTING_CLOSING') {
            throw new GameStateError('目前無法下注');
        }

        // 3. 驗證下注金額
        if (amount <= 0) {
            throw new ValidationError('下注金額必須大於 0');
        }

        // 4. 驗證下注類型
        if (!this.isValidBetType(betType)) {
            throw new ValidationError('無效的下注類型');
        }

        // 5. 檢查餘額
        const { balance } = await walletService.getBalance(telegramId);
        if (balance < amount) {
            throw new InsufficientBalanceError();
        }

        // 6. 執行下注（使用 transaction 確保原子性）
        return prisma.$transaction(async (tx: any) => {
            // 凍結用戶下注金額
            await walletService.freezeForBet(telegramId, amount, currentGame.id, tx);

            // 增加彩池
            await poolService.addToPool(amount, tx);

            // 建立下注記錄
            const bet = await tx.bet.create({
                data: {
                    gameId: currentGame.id,
                    telegramId,
                    betType,
                    amount,
                },
                include: {
                    member: {
                        select: {
                            username: true,
                        },
                    },
                },
            });

            return bet;
        }, {
            timeout: 15000,
        });
    }

    /**
     * 取得遊戲的所有下注
     */
    async getBetsByGame(gameId: string) {
        return prisma.bet.findMany({
            where: { gameId },
            include: {
                member: {
                    select: {
                        username: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }

    /**
     * 取得用戶的下注記錄
     */
    async getBetsByMember(telegramId: string, limit: number = 50) {
        return prisma.bet.findMany({
            where: { telegramId },
            include: {
                game: {
                    select: {
                        id: true,
                        sum: true,
                        endedAt: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    /**
     * 驗證下注類型
     */
    private isValidBetType(betType: string): boolean {
        const validTypes = [
            '大',
            '小',
            '豹子',
            '和值3', '和值4', '和值5', '和值6', '和值7', '和值8', '和值9',
            '和值10', '和值11', '和值12', '和值13', '和值14', '和值15',
            '和值16', '和值17', '和值18',
        ];

        return validTypes.includes(betType);
    }
}
