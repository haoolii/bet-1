import { Router } from 'express';

const router: Router = Router();

router.post('/login', (req, res) => {
    const { username, password } = req.body;

    // 預設帳號密碼 admin admin
    if (username === 'admin' && password === 'admin') {
        return res.json({
            success: true,
            token: 'fake-jwt-token-for-dev',
            user: { username: 'admin' }
        });
    }

    return res.status(401).json({
        success: false,
        message: '帳號或密碼錯誤'
    });
});

export { router as authRoutes };
