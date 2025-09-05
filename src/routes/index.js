import express from 'express';
import authRoutes from './auth.routes.js';
import artistRoutes from './artist.routes.js';
import hostRoutes from './host.routes.js';
import userRoutes from './user.routes.js';
import nftsRoutes from './nfts.routes.js';
import adminRoutes from './admin.routes.js';
import uploadsRoutes from './uploads.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/artists', artistRoutes);
router.use('/hosts', hostRoutes);
router.use('/users', userRoutes);
router.use('/nfts', nftsRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadsRoutes);

export default router;
