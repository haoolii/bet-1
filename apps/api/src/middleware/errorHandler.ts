import { Request, Response, NextFunction } from 'express';
import { AppError } from '@ks-game/core';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
    console.error('API Error:', err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
        });
    }

    res.status(500).json({
        error: 'Internal server error',
        message: err.message,
    });
}
