import { GameStatus, GameEvent } from '../types';
import { GameService } from '../game/GameService';
import { SettlementService } from '../game/SettlementService';

const gameService = new GameService();
const settlementService = new SettlementService();

export interface GameStateMachineCallbacks {
    onBettingOpen?: (gameId: string) => Promise<void>;
    onBettingClosing?: (gameId: string) => Promise<void>;
    onBettingClosed?: (gameId: string) => Promise<void>;
    onRolling?: (gameId: string) => Promise<{ dice1: number; dice2: number; dice3: number }>;
    onSettling?: (gameId: string) => Promise<void>;
    onRest?: () => Promise<void>;
}

export class GameStateMachine {
    private currentGameId: string | null = null;
    private callbacks: GameStateMachineCallbacks;

    constructor(callbacks: GameStateMachineCallbacks) {
        this.callbacks = callbacks;
    }

    /**
     * 處理狀態轉換
     */
    async transition(event: GameEvent): Promise<void> {
        switch (event) {
            case 'START_BETTING':
                await this.handleStartBetting();
                break;
            case 'CLOSE_BETTING_SOON':
                await this.handleCloseBettingSoon();
                break;
            case 'CLOSE_BETTING':
                await this.handleCloseBetting();
                break;
            case 'START_ROLLING':
                await this.handleStartRolling();
                break;
            case 'START_SETTLING':
                await this.handleStartSettling();
                break;
            case 'START_REST':
                await this.handleStartRest();
                break;
            case 'NEXT_ROUND':
                await this.handleStartBetting();
                break;
        }
    }

    /**
     * 開始下注階段
     */
    private async handleStartBetting() {
        const game = await gameService.createGame();
        this.currentGameId = game.id;

        await gameService.updateGameStatus(game.id, 'BETTING_OPEN');

        if (this.callbacks.onBettingOpen) {
            await this.callbacks.onBettingOpen(game.id);
        }
    }

    /**
     * 即將封盤（最後 10 秒）
     */
    private async handleCloseBettingSoon() {
        if (!this.currentGameId) return;

        await gameService.updateGameStatus(this.currentGameId, 'BETTING_CLOSING');

        if (this.callbacks.onBettingClosing) {
            await this.callbacks.onBettingClosing(this.currentGameId);
        }
    }

    /**
     * 封盤
     */
    private async handleCloseBetting() {
        if (!this.currentGameId) return;

        await gameService.updateGameStatus(this.currentGameId, 'BETTING_CLOSED');

        if (this.callbacks.onBettingClosed) {
            await this.callbacks.onBettingClosed(this.currentGameId);
        }
    }

    /**
     * 開始擲骰
     */
    private async handleStartRolling() {
        if (!this.currentGameId) return;

        await gameService.updateGameStatus(this.currentGameId, 'ROLLING');

        if (this.callbacks.onRolling) {
            const { dice1, dice2, dice3 } = await this.callbacks.onRolling(this.currentGameId);
            await gameService.recordDiceResults(this.currentGameId, dice1, dice2, dice3);
        }
    }

    /**
     * 開始結算
     */
    private async handleStartSettling() {
        if (!this.currentGameId) return;

        await gameService.updateGameStatus(this.currentGameId, 'SETTLING');

        // 執行結算
        await settlementService.settleGame(this.currentGameId);

        if (this.callbacks.onSettling) {
            await this.callbacks.onSettling(this.currentGameId);
        }
    }

    /**
     * 休息時間
     */
    private async handleStartRest() {
        if (this.currentGameId) {
            await gameService.updateGameStatus(this.currentGameId, 'REST');
        }

        if (this.callbacks.onRest) {
            await this.callbacks.onRest();
        }

        this.currentGameId = null;
    }

    /**
     * 取得當前遊戲 ID
     */
    getCurrentGameId(): string | null {
        return this.currentGameId;
    }
}
