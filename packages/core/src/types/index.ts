// Type definitions (since SQLite doesn't support enums)
export type GameStatus = 'BETTING_OPEN' | 'BETTING_CLOSING' | 'BETTING_CLOSED' | 'ROLLING' | 'SETTLING' | 'REST';
export type BetResult = 'WIN' | 'LOSE';
export type MemberStatus = 'PENDING' | 'APPROVED' | 'BLOCKED';
export type TransactionType = 'ADMIN_ADD' | 'ADMIN_DEDUCT' | 'BET' | 'WIN' | 'LOSE';


// Bet types
export type BetType = '大' | '小' | '豹子' | '和值3' | '和值4' | '和值5' | '和值6' | '和值7' | '和值8' | '和值9' | '和值10' | '和值11' | '和值12' | '和值13' | '和值14' | '和值15' | '和值16' | '和值17' | '和值18';

// Payout rates
export const PAYOUT_RATES: Record<string, number> = {
    '大': 1,
    '小': 1,
    '豹子': 10,
    '和值3': 50,
    '和值4': 30,
    '和值5': 18,
    '和值6': 14,
    '和值7': 12,
    '和值8': 8,
    '和值9': 6,
    '和值10': 6,
    '和值11': 6,
    '和值12': 6,
    '和值13': 8,
    '和值14': 12,
    '和值15': 14,
    '和值16': 18,
    '和值17': 30,
    '和值18': 50,
};

// Game events
export type GameEvent =
    | 'START_BETTING'
    | 'CLOSE_BETTING_SOON'
    | 'CLOSE_BETTING'
    | 'START_ROLLING'
    | 'START_SETTLING'
    | 'START_REST'
    | 'NEXT_ROUND';

// Error types
export class AppError extends Error {
    constructor(
        message: string,
        public code: string,
        public statusCode: number = 400
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export class NotFoundError extends AppError {
    constructor(message: string) {
        super(message, 'NOT_FOUND', 404);
    }
}

export class ValidationError extends AppError {
    constructor(message: string) {
        super(message, 'VALIDATION_ERROR', 400);
    }
}

export class InsufficientBalanceError extends AppError {
    constructor() {
        super('餘額不足', 'INSUFFICIENT_BALANCE', 400);
    }
}

export class GameStateError extends AppError {
    constructor(message: string) {
        super(message, 'GAME_STATE_ERROR', 400);
    }
}
