import express from 'express';
import controller from '../controllers/nfts.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import rolesMiddleware from '../middleware/roles.middleware.js';

const router = express.Router();

router.get('/:contract/:tokenId', controller.getNFT);
router.post('/:contract/:tokenId/transfer', authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.transferRecord);

export default router;
