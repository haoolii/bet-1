import { prisma } from '@ks-game/db';

export class ConfigService {
    /**
     * 從資料庫或實體環境變數取得設定
     */
    async get(key: string, defaultValue?: string): Promise<string> {
        try {
            const dbConfig = await prisma.config.findUnique({
                where: { key },
            });
            console.log('dbConfigdbConfigdbConfigdbConfig', dbConfig)

            if (dbConfig) {
                return dbConfig.value;
            }
        } catch (error) {
            console.error(`讀取設定 ${key} 失敗:`, error);
        }

        return defaultValue || '';
    }

    async getNumber(key: string, defaultValue?: number): Promise<number> {
        const val = await this.get(key);
        return val ? parseInt(val, 10) : (defaultValue || 0);
    }

    async getJSON<T>(key: string, defaultValue?: T): Promise<T> {
        const val = await this.get(key);
        try {
            return val ? JSON.parse(val) : (defaultValue as T);
        } catch {
            return defaultValue as T;
        }
    }

    async set(key: string, value: string) {
        return prisma.config.upsert({
            where: { key },
            update: { value },
            create: { key, value },
        });
    }

    /**
     * 取得所有賠率
     */
    async getPayoutRates(): Promise<Record<string, number>> {
        const rates = await this.getJSON<Record<string, number>>('payout_rates');
        if (rates && Object.keys(rates).length > 0) {
            return rates;
        }

        // 預設賠率
        return {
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
    }
}
