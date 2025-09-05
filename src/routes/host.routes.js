import express from 'express';
import controller from '../controllers/host.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import rolesMiddleware from '../middleware/roles.middleware.js';

const router = express.Router();

router.post('/nodes', authMiddleware, rolesMiddleware('Host'), controller.registerNode);
router.put('/nodes/:nodeId', authMiddleware, rolesMiddleware('Host'), controller.updateNode);
router.get('/earnings', authMiddleware, rolesMiddleware('Host'), controller.hostEarnings);
router.get('/streams', authMiddleware, rolesMiddleware('Host'), controller.hostStreams);
router.post('/payouts/request', authMiddleware, rolesMiddleware('Host'), controller.requestPayout);

export default router;
