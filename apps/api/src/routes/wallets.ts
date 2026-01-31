import { Router } from 'express';
import { WalletService } from '@ks-game/core';

const router: Router = Router();
const walletService = new WalletService();

// 取得錢包餘額
router.get('/:telegramId', async (req, res, next) => {
    try {
        const { balance, frozenBalance } = await walletService.getBalance(req.params.telegramId);
        res.json({ telegramId: req.params.telegramId, balance, frozenBalance });
    } catch (error) {
        next(error);
    }
});

// 調整餘額（增加）
router.post('/:telegramId/add', async (req, res, next) => {
    try {
        const { amount, note } = req.body;
        const result = await walletService.adminAddBalance(req.params.telegramId, amount, note);
        res.json(result);
    } catch (error) {
        next(error);
    }
});

// 調整餘額（扣除）
router.post('/:telegramId/deduct', async (req, res, next) => {
    try {
        const { amount, note } = req.body;
        const result = await walletService.adminDeductBalance(req.params.telegramId, amount, note);
        res.json(result);
    } catch (error) {
        next(error);
    }
});

// 取得交易記錄
router.get('/:telegramId/transactions', async (req, res, next) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
        const transactions = await walletService.getTransactions(req.params.telegramId, limit);
        res.json(transactions);
    } catch (error) {
        next(error);
    }
});

// 取得所有交易記錄
router.get('/transactions/all', async (req, res, next) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
        const transactions = await walletService.getAllTransactions(limit);
        res.json(transactions);
    } catch (error) {
        next(error);
    }
});

export { router as walletRoutes };
