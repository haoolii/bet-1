import { CommandContext, Context } from 'grammy';
import { WalletService, MemberService } from '@ks-game/core';

const walletService = new WalletService();
const memberService = new MemberService();

export async function balanceHandler(ctx: CommandContext<Context>) {
    const telegramId = ctx.from?.id.toString();

    if (!telegramId) {
        await ctx.reply('❌ 無法取得您的 Telegram ID');
        return;
    }

    try {
        // 檢查會員狀態
        const member = await memberService.getMember(telegramId);

        if (member.status === 'PENDING') {
            await ctx.reply('⏳ 您的帳號尚未通過審核，無法查詢餘額。');
            return;
        }

        if (member.status === 'BLOCKED') {
            await ctx.reply('❌ 您的帳號已被停權。');
            return;
        }

        // 查詢餘額
        const { balance, frozenBalance } = await walletService.getBalance(telegramId);

        await ctx.reply(
            `💰 您的錢包資訊\n\n` +
            `帳號: ${member.username || telegramId}\n` +
            `可用餘額: ${balance.toFixed(2)} 元\n` +
            `凍結金額: ${frozenBalance.toFixed(2)} 元`
        );
    } catch (error: any) {
        console.error('Balance handler error:', error);
        await ctx.reply(`❌ 查詢失敗: ${error.message}`);
    }
}
