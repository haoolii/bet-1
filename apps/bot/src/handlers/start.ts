import { CommandContext, Context } from 'grammy';
import { MemberService } from '@ks-game/core';

const memberService = new MemberService();

export async function startHandler(ctx: CommandContext<Context>) {
    const telegramId = ctx.from?.id.toString();
    const username = ctx.from?.username;

    if (!telegramId) {
        await ctx.reply('❌ 無法取得您的 Telegram ID');
        return;
    }

    try {
        // 檢查是否已註冊
        const existing = await memberService.getMember(telegramId).catch(() => null);

        if (existing) {
            if (existing.status === 'PENDING') {
                await ctx.reply('⏳ 您的帳號正在審核中，請耐心等候管理員審核。');
            } else if (existing.status === 'APPROVED') {
                await ctx.reply('✅ 您已經是會員了！\n\n使用 /balance 查詢餘額\n使用 /bet 進行下注');
            } else {
                await ctx.reply('❌ 您的帳號已被停權，請聯繫管理員。');
            }
            return;
        }

        // 建立新會員
        await memberService.createMember(telegramId, username);

        await ctx.reply(
            '🎉 歡迎加入骰子快三遊戲！\n\n' +
            '您的帳號已建立，目前狀態為「待審核」。\n' +
            '請等候管理員審核通過後即可開始遊戲。\n\n' +
            '審核通過後，您可以使用以下指令：\n' +
            '/balance - 查詢餘額\n' +
            '/bet <類型> <金額> - 下注'
        );
    } catch (error: any) {
        console.error('Start handler error:', error);
        await ctx.reply(`❌ 註冊失敗: ${error.message}`);
    }
}
