import { prisma } from '@ks-game/db';
import { NotFoundError, ValidationError, MemberStatus } from '../types';

export class MemberService {
    /**
     * 建立新會員（狀態為 PENDING）
     */
    async createMember(telegramId: string, username?: string) {
        const existing = await prisma.member.findUnique({
            where: { telegramId },
        });

        if (existing) {
            throw new ValidationError('會員已存在');
        }

        const member = await prisma.member.create({
            data: {
                telegramId,
                username,
                status: 'PENDING',
            },
        });

        // 同時建立錢包
        await prisma.wallet.create({
            data: {
                telegramId,
                balance: 0,
                frozenBalance: 0,
            },
        });

        return member;
    }

    /**
     * 取得會員資訊
     */
    async getMember(telegramId: string) {
        const member = await prisma.member.findUnique({
            where: { telegramId },
            include: { wallet: true },
        });

        if (!member) {
            throw new NotFoundError('會員不存在');
        }

        return member;
    }

    /**
     * 取得所有會員
     */
    async getAllMembers(status?: MemberStatus) {
        return prisma.member.findMany({
            where: status ? { status } : undefined,
            include: { wallet: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * 審核通過會員
     */
    async approveMember(telegramId: string) {
        const member = await this.getMember(telegramId);

        if (member.status !== 'PENDING') {
            throw new ValidationError('只能審核待審核的會員');
        }

        return prisma.member.update({
            where: { telegramId },
            data: { status: 'APPROVED' },
        });
    }

    /**
     * 停權會員
     */
    async blockMember(telegramId: string) {
        return prisma.member.update({
            where: { telegramId },
            data: { status: 'BLOCKED' },
        });
    }

    /**
     * 檢查會員是否可以參與遊戲
     */
    async canPlay(telegramId: string): Promise<boolean> {
        const member = await prisma.member.findUnique({
            where: { telegramId },
        });

        return member?.status === 'APPROVED';
    }
}
