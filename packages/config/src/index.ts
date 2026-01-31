import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from root directory or CWD
const rootEnvPath = path.resolve(__dirname, '../../../.env');
console.log('[Config] Loading .env from:', rootEnvPath);
const result = dotenv.config({ path: rootEnvPath });

if (result.error) {
    console.warn('[Config] Warning: Failed to load root .env file:', result.error.message);
} else {
    console.log('[Config] Loaded .env successfully.');
}

// Fallback to CWD
dotenv.config();

export interface AppConfig {
    api: {
        port: number;
        apiKey: string;
    };
    database: {
        url: string;
    };
}

function getEnv(key: string, defaultValue?: string): string {
    const value = process.env[key] || defaultValue;
    if (!value) {
        console.warn(`[Config] Warning: Missing env ${key}, using default: ${defaultValue}`);
    } else {
        // console.log(`[Config] Found env ${key}`); // Optional: noisy
    }
    return value || defaultValue || '';
}

function getEnvNumber(key: string, defaultValue?: number): number {
    const value = process.env[key];
    return value ? parseInt(value, 10) : (defaultValue || 0);
}

export const config: AppConfig = {
    api: {
        port: getEnvNumber('API_PORT', 3001),
        apiKey: getEnv('API_KEY', 'dev-api-key'),
    },
    database: {
        url: getEnv('DATABASE_URL', 'file:./dev.db'),
    },
};

console.log('[Config] Effective Database URL:', config.database.url);
