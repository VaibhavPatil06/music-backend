import express from 'express';
import controller from '../controllers/user.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/library', authMiddleware, controller.getLibrary);
router.post('/playlists', authMiddleware, controller.createPlaylist);
router.get('/playlists', authMiddleware, controller.getPlaylists);
router.put('/playlists/:id', authMiddleware, controller.updatePlaylist);
router.delete('/playlists/:id', authMiddleware, controller.deletePlaylist);
router.post('/stream/start', authMiddleware, controller.streamStart);
router.post('/stream/stop', authMiddleware, controller.streamStop);
router.get('/rewards', authMiddleware, controller.getRewardsOverview);

export default router;
