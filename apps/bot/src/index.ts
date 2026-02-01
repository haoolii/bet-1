import { Bot } from 'grammy';
import { ConfigService } from '@ks-game/core';
import { setupHandlers } from './handlers';
import { GameScheduler } from './scheduler/GameScheduler';

async function main() {
    console.log('🎲 啟動 Telegram 骰子快三遊戲 Bot...');

    const configService = new ConfigService();
    const botToken = await configService.get('botToken');
    const gameGroupId = await configService.get('gameGroupId');
    console.log('botToken', botToken);
    console.log('gameGroupId', gameGroupId);
    if (!botToken) {
        console.error('❌ 找不到 Bot Token，請在後台設定。');
        process.exit(1);
    }

    // 建立 Bot 實例
    const bot = new Bot(botToken);

    // 註冊指令處理器
    setupHandlers(bot);

    // 監聽所有訊息以利除錯
    bot.use(async (ctx, next) => {
        if (ctx.message?.text) {
            console.log(`📩 收到訊息 [${ctx.from?.username || ctx.from?.id}]: ${ctx.message.text}`);
        }
        await next();
    });

    // 啟動 Bot
    bot.start({
        onStart: () => {
            console.log('✅ Bot 已啟動');
            console.log(`📱 群組 ID: ${gameGroupId}`);
        },
    });

    // 啟動遊戲排程器
    const scheduler = new GameScheduler(bot);
    scheduler.start().catch(err => {
        console.error('❌ 遊戲排程器啟動失敗:', err);
    });

    // 優雅關閉
    process.once('SIGINT', () => {
        console.log('\n⏹️  停止 Bot...');
        scheduler.stop();
        bot.stop();
    });
    process.once('SIGTERM', () => {
        console.log('\n⏹️  停止 Bot...');
        scheduler.stop();
        bot.stop();
    });
}

main().catch((error) => {
    console.error('❌ Bot 啟動失敗:', error);
    process.exit(1);
});
