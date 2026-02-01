import { PrismaClient } from './generated/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

// Sandbox mode detection
console.log('process.env.SANDBOX_MODE', process.env.SANDBOX_MODE);
const isSandboxMode = process.env.SANDBOX_MODE === 'true';
const dbName = isSandboxMode ? 'sandbox.db' : 'dev.db';

// Construct the database URL dynamically
const dbPath = path.resolve(__dirname, '../prisma', dbName);
const databaseUrl = `file:${dbPath}`;

console.log(`[Database] Mode: ${isSandboxMode ? 'SANDBOX' : 'PRODUCTION'}, Using: ${dbName}`);
console.log(`[Database] URL: ${databaseUrl}`);

// Singleton pattern for Prisma Client
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
    globalForPrisma.prisma ||
    new PrismaClient({
        datasources: {
            db: {
                url: databaseUrl,
            },
        },
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export * from './generated/client';
