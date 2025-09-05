import express from 'express';
import controller from '../controllers/admin.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import rolesMiddleware from '../middleware/roles.middleware.js';

const router = express.Router();

router.get('/analytics', authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.getPlatformAnalytics);
router.route('/users/:id').get(authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.manageUser).put(authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.manageUser).delete(authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.manageUser);
router.get('/reports', authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.listReports);
router.post('/payouts/trigger', authMiddleware, rolesMiddleware('Owner', 'Admin'), controller.triggerPayouts);

export default router;
