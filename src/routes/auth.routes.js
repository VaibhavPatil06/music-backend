import express from 'express';
import controller from '../controllers/auth.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.get('/me', authMiddleware, controller.me);
router.post('/password/change', authMiddleware, controller.changePassword);
router.post('/wallet/nonce', controller.walletNonce);
router.post('/wallet/verify', controller.walletVerify);
router.post('/wallet/link', authMiddleware, controller.linkWallet);
router.post('/wallet/unlink', authMiddleware, controller.unlinkWallet);

export default router;
