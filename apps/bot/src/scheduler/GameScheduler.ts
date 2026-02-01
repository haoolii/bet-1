import { Bot } from 'grammy';
import { GameStateMachine } from '@ks-game/core';
import { BetService, SettlementService, ConfigService } from '@ks-game/core';
import { sandboxMessageService } from '../services/SandboxMessageService';

const betService = new BetService();
const settlementService = new SettlementService();
const isSandboxMode = process.env.SANDBOX_MODE === 'true';

export class GameScheduler {
    private bot: Bot;
    private stateMachine: GameStateMachine;
    private configService: ConfigService;
    private timers: NodeJS.Timeout[] = [];

    constructor(bot: Bot) {
        this.bot = bot;

        this.configService = new ConfigService();

        // 初始化狀態機並設定回調
        this.stateMachine = new GameStateMachine({
            onBettingOpen: this.handleBettingOpen.bind(this),
            onBettingClosing: this.handleBettingClosing.bind(this),
            onBettingClosed: this.handleBettingClosed.bind(this),
            onRolling: this.handleRolling.bind(this),
            onSettling: this.handleSettling.bind(this),
            onRest: this.handleRest.bind(this),
        });
    }

    /**
     * 啟動排程器
     */
    async start() {
        console.log('🎮 啟動遊戲排程器...');
        await this.stateMachine.transition('START_BETTING');
    }

    /**
     * 停止排程器
     */
    stop() {
        console.log('⏹️  停止遊戲排程器...');
        this.timers.forEach((timer) => clearTimeout(timer));
        this.timers = [];
    }

    /**
     * 開盤通知
     */
    private async handleBettingOpen(gameId: string) {
        console.log(`📢 開盤: ${gameId}`);

        const duration = await this.configService.getNumber('bettingDuration', 60);

        await this.sendToGroup(
            `🎲 新一局開始！\n\n` +
            `⏰ 下注時間: ${duration} 秒\n` +
            `💰 使用 /bet <類型> <金額> 進行下注\n\n` +
            `可下注類型:\n` +
            `• 大 (11-17，不含豹子)\n` +
            `• 小 (4-10，不含豹子)\n` +
            `• 豹子 (三個相同)\n` +
            `• 和值3 ~ 和值18\n\n` +
            `祝各位好運！🍀`
        );

        // 設定封盤倒數提醒
        const closingSoonDelay = Math.max((duration - 10) * 1000, 0);
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('CLOSE_BETTING_SOON');
            }, closingSoonDelay)
        );
    }

    /**
     * 即將封盤通知
     */
    private async handleBettingClosing(gameId: string) {
        console.log(`⏰ 即將封盤: ${gameId}`);

        await this.sendToGroup(`⏰ 最後 10 秒！請把握時間下注！`);

        // 10 秒後封盤
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('CLOSE_BETTING');
            }, 10000)
        );
    }

    /**
     * 封盤通知
     */
    private async handleBettingClosed(gameId: string) {
        console.log(`🔒 封盤: ${gameId}`);

        const bets = await betService.getBetsByGame(gameId);

        let message = `🔒 封盤！\n\n`;

        if (bets.length === 0) {
            message += `本局無人下注`;
        } else {
            message += `本局下注清單:\n`;
            bets.forEach((bet, index) => {
                message += `${index + 1}. ${bet.member.username || '匿名'} - ${bet.betType} ${bet.amount} 元\n`;
            });
        }

        await this.sendToGroup(message);

        // 2 秒後開始擲骰
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('START_ROLLING');
            }, 2000)
        );
    }

    /**
     * 擲骰
     */
    private async handleRolling(gameId: string): Promise<{ dice1: number; dice2: number; dice3: number }> {
        console.log(`🎲 擲骰: ${gameId}`);

        await this.sendToGroup(`🎲 開始擲骰...`);

        // 發送 3 次 Telegram Dice
        const dice1 = await this.sendDice();
        await this.sleep(1500);

        const dice2 = await this.sendDice();
        await this.sleep(1500);

        const dice3 = await this.sendDice();
        await this.sleep(2000);

        // 2 秒後開始結算
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('START_SETTLING');
            }, 2000)
        );

        return { dice1, dice2, dice3 };
    }

    /**
     * 結算
     */
    private async handleSettling(gameId: string) {
        console.log(`💰 結算: ${gameId}`);

        const summary = await settlementService.getSettlementSummary(gameId);

        let message = `🎯 結算結果\n\n`;
        message += `骰子: ${summary.diceResult.join(' + ')} = ${summary.sum}\n\n`;

        if (summary.winners.length > 0) {
            message += `🎉 恭喜中獎:\n`;
            summary.winners.forEach((winner) => {
                message += `• ${winner.username || '匿名'} - ${winner.betType} 贏得 ${winner.winAmount?.toFixed(2)} 元\n`;
            });
            message += `\n`;
        }

        if (summary.losers.length > 0) {
            message += `😢 未中獎:\n`;
            summary.losers.forEach((loser) => {
                message += `• ${loser.username || '匿名'} - ${loser.betType}\n`;
            });
        }

        await this.sendToGroup(message);

        // 進入休息時間
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('START_REST');
            }, 3000)
        );
    }

    /**
     * 休息時間
     */
    private async handleRest() {
        console.log(`😴 休息時間`);

        const duration = await this.configService.getNumber('restDuration', 10);

        await this.sendToGroup(
            `😴 休息 ${duration} 秒\n\n` +
            `下一局即將開始...`
        );

        // 休息後開始下一局
        this.timers.push(
            setTimeout(() => {
                this.stateMachine.transition('NEXT_ROUND');
            }, duration * 1000)
        );
    }

    /**
     * 發送訊息到群組（支援 Sandbox 模式）
     */
    private async sendToGroup(message: string) {
        try {
            if (isSandboxMode) {
                // Sandbox 模式：發送到 Sandbox App
                await sandboxMessageService.sendMessage('sandbox_group', message);
                console.log('[Sandbox] Message sent to sandbox app');
            } else {
                // 正常模式：發送到 Telegram
                const gameGroupId = await this.configService.get('gameGroupId');
                await this.bot.api.sendMessage(gameGroupId, message);
            }
        } catch (error) {
            console.error('發送訊息失敗:', error);
        }
    }

    /**
     * 發送 Telegram Dice 並取得結果（支援 Sandbox 模式）
     */
    private async sendDice(): Promise<number> {
        try {
            if (isSandboxMode) {
                // Sandbox 模式：生成隨機骰子
                const value = Math.floor(Math.random() * 6) + 1;
                console.log(`[Sandbox] Generated dice: ${value}`);
                return value;
            } else {
                // 正常模式：使用 Telegram Dice API
                const gameGroupId = await this.configService.get('gameGroupId');
                const message = await this.bot.api.sendDice(gameGroupId, '🎲');
                return message.dice?.value || 1;
            }
        } catch (error) {
            console.error('發送骰子失敗:', error);
            // 如果失敗，返回隨機值
            return Math.floor(Math.random() * 6) + 1;
        }
    }

    /**
     * 延遲函數
     */
    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
