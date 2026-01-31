import { CommandContext, Context } from 'grammy';
import { BetService, ValidationError, InsufficientBalanceError, GameStateError } from '@ks-game/core';

const betService = new BetService();

export async function betHandler(ctx: CommandContext<Context>) {
    const telegramId = ctx.from?.id.toString();

    if (!telegramId) {
        await ctx.reply('❌ 無法取得您的 Telegram ID');
        return;
    }

    // 解析指令參數: /bet 大 100
    const args = ctx.match?.toString().trim().split(/\s+/) || [];

    if (args.length < 2) {
        await ctx.reply(
            '❌ 指令格式錯誤\n\n' +
            '正確格式: /bet <類型> <金額>\n\n' +
            '範例:\n' +
            '/bet 大 100\n' +
            '/bet 小 50\n' +
            '/bet 豹子 20\n' +
            '/bet 和值10 30\n\n' +
            '可用類型: 大、小、豹子、和值3~和值18'
        );
        return;
    }

    const betType = args[0];
    const amount = parseFloat(args[1]);

    if (isNaN(amount) || amount <= 0) {
        await ctx.reply('❌ 金額必須是大於 0 的數字');
        return;
    }

    try {
        const bet = await betService.placeBet(telegramId, betType, amount);

        await ctx.reply(
            `✅ 下注成功！\n\n` +
            `類型: ${bet.betType}\n` +
            `金額: ${bet.amount.toFixed(2)} 元\n` +
            `時間: ${bet.createdAt.toLocaleString('zh-TW')}\n\n` +
            `祝您好運！🍀`
        );
    } catch (error: any) {
        console.error('Bet handler error:', error);

        if (error instanceof ValidationError) {
            await ctx.reply(`❌ ${error.message}`);
        } else if (error instanceof InsufficientBalanceError) {
            await ctx.reply('❌ 餘額不足，請先儲值');
        } else if (error instanceof GameStateError) {
            await ctx.reply(`❌ ${error.message}`);
        } else {
            await ctx.reply(`❌ 下注失敗: ${error.message}`);
        }
    }
}
