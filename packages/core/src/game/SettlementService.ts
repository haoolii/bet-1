import { prisma } from '@ks-game/db';
import { PAYOUT_RATES } from '../types';
import { WalletService } from '../wallet/WalletService';
import { PoolService } from '../pool/PoolService';
import { GameService } from './GameService';
import { BetService } from './BetService';
import { ConfigService } from '../config/ConfigService';

const walletService = new WalletService();
const poolService = new PoolService();
const gameService = new GameService();
const betService = new BetService();
const configService = new ConfigService();

export class SettlementService {
    /**
     * 結算遊戲
     */
    async settleGame(gameId: string) {
        const game = await gameService.getGame(gameId);

        if (!game.sum) {
            throw new Error('遊戲尚未擲骰');
        }

        const bets = await betService.getBetsByGame(gameId);

        const commissionRate = await configService.getNumber('commission_rate', 0); // 百分比，例如 5 代表 5%

        // 使用單一事務處理所有結算
        await prisma.$transaction(async (tx: any) => {
            for (const bet of bets) {
                const isWin = this.checkWin(bet.betType, game.sum!, game.dice1!, game.dice2!, game.dice3!);

                if (isWin) {
                    const grossWinAmount = await this.calculateWinAmount(bet.betType, bet.amount);
                    const prizeAmount = grossWinAmount - bet.amount;

                    // 計算水錢
                    const commission = prizeAmount * (commissionRate / 100);
                    const netWinAmount = grossWinAmount - commission;

                    // 更新下注結果
                    await tx.bet.update({
                        where: { id: bet.id },
                        data: {
                            result: 'WIN',
                            winAmount: netWinAmount,
                        },
                    });

                    // 用戶贏錢入帳（包括退回本金，扣除水錢）
                    await walletService.settleWin(bet.telegramId, bet.amount, netWinAmount, gameId, tx);

                    // 從彩池扣除總獎金部分 (grossWinAmount - bet.amount)
                    // 這樣彩池就不會包含這筆水錢（水錢會被轉移到 totalCommission）
                    await poolService.deductFromPool(prizeAmount, tx);

                    // 記錄水錢收入（從總獎金中提取）
                    if (commission > 0) {
                        await poolService.addCommission(commission, tx);

                        // 建立詳細記錄
                        await tx.commissionRecord.create({
                            data: {
                                gameId,
                                betId: bet.id,
                                telegramId: bet.telegramId,
                                amount: commission,
                            },
                        });
                    }
                } else {
                    // 更新下注結果為輸
                    await tx.bet.update({
                        where: { id: bet.id },
                        data: {
                            result: 'LOSE',
                            winAmount: 0,
                        },
                    });

                    // 用戶輸錢（處理凍結金額）
                    await walletService.settleLose(bet.telegramId, bet.amount, gameId, tx);
                }
            }

            // 結束遊戲
            await gameService.endGame(gameId, tx);
        }, {
            timeout: 30000, // 結算可能包含多個下注，給予更長的逾時時間
        });

        return gameService.getGameStats(gameId);
    }

    /**
     * 檢查是否贏
     */
    private checkWin(betType: string, sum: number, dice1: number, dice2: number, dice3: number): boolean {
        // 豹子（三個相同）
        if (betType === '豹子') {
            return dice1 === dice2 && dice2 === dice3;
        }

        // 大（11-17，排除豹子）
        if (betType === '大') {
            const isBaozi = dice1 === dice2 && dice2 === dice3;
            return sum >= 11 && sum <= 17 && !isBaozi;
        }

        // 小（4-10，排除豹子）
        if (betType === '小') {
            const isBaozi = dice1 === dice2 && dice2 === dice3;
            return sum >= 4 && sum <= 10 && !isBaozi;
        }

        // 和值
        if (betType.startsWith('和值')) {
            const targetSum = parseInt(betType.replace('和值', ''));
            return sum === targetSum;
        }

        return false;
    }

    /**
     * 計算贏錢金額
     */
    private async calculateWinAmount(betType: string, betAmount: number): Promise<number> {
        const payoutRates = await configService.getPayoutRates();
        const payoutRate = payoutRates[betType] || 1;
        return betAmount * (1 + payoutRate); // 本金 + 獎金
    }

    /**
     * 取得結算摘要
     */
    async getSettlementSummary(gameId: string) {
        const game = await gameService.getGame(gameId);
        const stats = await gameService.getGameStats(gameId);

        const winners = game.bets.filter((bet) => bet.result === 'WIN');
        const losers = game.bets.filter((bet) => bet.result === 'LOSE');

        return {
            gameId,
            diceResult: [game.dice1, game.dice2, game.dice3],
            sum: game.sum,
            totalBets: stats.totalBets,
            totalBetAmount: stats.totalBetAmount,
            totalWinAmount: stats.totalWinAmount,
            profit: stats.profit,
            winners: winners.map((bet) => ({
                username: bet.member.username,
                betType: bet.betType,
                amount: bet.amount,
                winAmount: bet.winAmount,
            })),
            losers: losers.map((bet) => ({
                username: bet.member.username,
                betType: bet.betType,
                amount: bet.amount,
            })),
        };
    }
}
