import User from '../models/user.model.js';
import Song from '../models/song.model.js';
import Earning from '../models/earning.model.js';
import AnalyticsDaily from '../models/analyticsDaily.model.js';

async function getPlatformAnalytics(req, res, next) {
  try {
    const totalStreams = await Earning.aggregate([{ $match: { type: 'stream' } }, { $group: { _id: null, total: { $sum: '$amountWOOD' } } }]);
    const totalRevenueWOOD = totalStreams[0]?.total || 0;
    const activeArtistsCount = await User.countDocuments({ roles: 'Artist' });
    res.json({ totalRevenueWOOD, activeArtistsCount });
  } catch (err) {
    next(err);
  }
}

async function manageUser(req, res, next) {
  try {
    const { id } = req.params;
    if (req.method === 'GET') {
      const user = await User.findById(id).select('-passwordHash -refreshTokens');
      if (!user) return res.status(404).json({ error: 'not found' });
      return res.json({ user });
    } else if (req.method === 'PUT') {
      const updates = req.body;
      const user = await User.findByIdAndUpdate(id, updates, { new: true }).select('-passwordHash -refreshTokens');
      return res.json({ user });
    } else if (req.method === 'DELETE') {
      await User.findByIdAndDelete(id);
      return res.json({ ok: true });
    }
  } catch (err) {
    next(err);
  }
}

async function listReports(req, res, next) {
  try {
    const AuditLog = (await import('../models/auditlog.model.js')).default;
    const reports = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100);
    res.json({ reports });
  } catch (err) {
    next(err);
  }
}

async function triggerPayouts(req, res, next) {
  try {
    const payoutSvc = (await import('../services/payout.service.js')).default;
    const result = await payoutSvc.enqueuePayouts({ minThresholdWOOD: req.body.minThreshold || 1000, batchMax: req.body.batchMax || 50 });
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

export default { getPlatformAnalytics, manageUser, listReports, triggerPayouts };
