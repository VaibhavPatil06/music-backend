import express from 'express';
import controller from '../controllers/artist.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import rolesMiddleware from '../middleware/roles.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.post('/', authMiddleware, rolesMiddleware('Artist'), controller.createSong);
router.post('/:id/upload', authMiddleware, rolesMiddleware('Artist'), upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'artwork', maxCount: 1 }]), controller.uploadFile);
router.post('/:id/publish', authMiddleware, rolesMiddleware('Artist'), controller.publishSong);
router.post('/:id/tokenize', authMiddleware, rolesMiddleware('Artist'), controller.tokenize);
router.get('/:id/earnings', authMiddleware, rolesMiddleware('Artist'), controller.earnings);
router.get('/:id/payouts', authMiddleware, rolesMiddleware('Artist'), controller.payouts);

export default router;
