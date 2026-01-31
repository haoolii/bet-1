import { Bot } from 'grammy';
import { startHandler } from './start';
import { balanceHandler } from './balance';
import { betHandler } from './bet';

export function setupHandlers(bot: Bot) {
    // /start - 註冊會員
    bot.command('start', startHandler);

    // /balance - 查詢餘額
    bot.command('balance', balanceHandler);

    // /bet - 下注
    bot.command('bet', betHandler);

    // 錯誤處理
    bot.catch((err) => {
        console.error('❌ Bot 錯誤:', err);
    });
}
