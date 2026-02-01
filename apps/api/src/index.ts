import express from 'express';
import cors from 'cors';
import { config } from '@ks-game/config';
import { authRoutes } from './routes/auth';
import { memberRoutes } from './routes/members';
import { walletRoutes } from './routes/wallets';
import { gameRoutes } from './routes/games';
import { poolRoutes } from './routes/pool';
import { configRoutes } from './routes/config';
import { betRoutes } from './routes/bets';
import { sandboxRoutes } from './routes/sandbox';
import { sandboxMessagesRoutes } from './routes/sandboxMessages';
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes// Routes
app.use('/api/auth', authRoutes);
app.use('/api/members', authMiddleware, memberRoutes);
app.use('/api/wallets', authMiddleware, walletRoutes);
app.use('/api/games', authMiddleware, gameRoutes);
app.use('/api/pool', authMiddleware, poolRoutes);
app.use('/api/config', authMiddleware, configRoutes);
app.use('/api/bets', authMiddleware, betRoutes);
app.use('/api/sandbox', authMiddleware, sandboxRoutes);
app.use('/api/sandbox', sandboxMessagesRoutes); // No auth for bot messages

// Error handler
app.use(errorHandler);

// Start server
const port = config.api.port;
app.listen(port, () => {
    console.log(`🚀 API Server running on http://localhost:${port}`);
});
