import { Router } from 'express';
import { GameService } from '@ks-game/core';

const router: Router = Router();
const gameService = new GameService();

// 取得當前遊戲
router.get('/current', async (req, res, next) => {
    try {
        const game = await gameService.getCurrentGame();
        res.json(game);
    } catch (error) {
        next(error);
    }
});

// 取得遊戲詳情
router.get('/:gameId', async (req, res, next) => {
    try {
        const game = await gameService.getGame(req.params.gameId);
        res.json(game);
    } catch (error) {
        next(error);
    }
});

// 取得遊戲歷史
router.get('/history/list', async (req, res, next) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
        const history = await gameService.getGameHistory(limit);
        res.json(history);
    } catch (error) {
        next(error);
    }
});

// 取得遊戲統計
router.get('/:gameId/stats', async (req, res, next) => {
    try {
        const stats = await gameService.getGameStats(req.params.gameId);
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

export { router as gameRoutes };
