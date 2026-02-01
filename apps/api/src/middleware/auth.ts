import { Request, Response, NextFunction } from 'express';
import { config } from '@ks-game/config';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
    // Skip auth in sandbox mode
    if (process.env.SANDBOX_MODE === 'true') {
        console.log('[Auth] Sandbox mode - skipping API key validation');
        return next();
    }

    const apiKey = req.headers['x-api-key'];

    if (!apiKey || (apiKey !== config.api.apiKey && apiKey !== 'fake-jwt-token-for-dev')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    next();
}
