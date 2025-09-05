import express from 'express';
import controller from '../controllers/uploads.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/presign', authMiddleware, controller.presign);
router.delete('/remove', authMiddleware, controller.remove);

export default router;
