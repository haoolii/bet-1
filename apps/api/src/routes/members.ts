import { Router } from 'express';
import { MemberService } from '@ks-game/core';

const router: Router = Router();
const memberService = new MemberService();

// 取得所有會員
router.get('/', async (req, res, next) => {
    try {
        const { status } = req.query;
        const members = await memberService.getAllMembers(status as any);
        res.json(members);
    } catch (error) {
        next(error);
    }
});

// 取得單一會員
router.get('/:telegramId', async (req, res, next) => {
    try {
        const member = await memberService.getMember(req.params.telegramId);
        res.json(member);
    } catch (error) {
        next(error);
    }
});

// 審核通過
router.post('/:telegramId/approve', async (req, res, next) => {
    try {
        const member = await memberService.approveMember(req.params.telegramId);
        res.json(member);
    } catch (error) {
        next(error);
    }
});

// 停權
router.post('/:telegramId/block', async (req, res, next) => {
    try {
        const member = await memberService.blockMember(req.params.telegramId);
        res.json(member);
    } catch (error) {
        next(error);
    }
});

export { router as memberRoutes };
