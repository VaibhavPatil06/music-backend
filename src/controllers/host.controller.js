import Host from '../models/host.model.js';
import AuditLog from '../models/auditlog.model.js';
import payoutsService from '../services/payout.service.js';

async function registerNode(req, res, next) {
  try {
    const node = req.body;
    let host = await Host.findOne({ userId: req.user._id });
    if (!host) {
      host = new Host({ userId: req.user._id, nodes: [node] });
    } else {
      host.nodes.push(node);
    }
    await host.save();
    await AuditLog.create({ actor: req.user._id, action: 'host.node.register', resource: 'Host', resourceId: host._id, meta: node });
    res.json({ host });
  } catch (err) {
    next(err);
  }
}

async function updateNode(req, res, next) {
  try {
    const { nodeId } = req.params;
    const updates = req.body;
    const host = await Host.findOne({ userId: req.user._id });
    if (!host) return res.status(404).json({ error: 'Host not found' });
    await host.updateNode(nodeId, updates);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

async function hostEarnings(req, res, next) {
  try {
    const Earning = (await import('../models/earning.model.js')).default;
    const earnings = await Earning.find({ beneficiaryUserId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ earnings });
  } catch (err) {
    next(err);
  }
}

async function hostStreams(req, res, next) {
  try {
    const Stream = (await import('../models/stream.model.js')).default;
    const streams = await Stream.find({ nodeId: { $in: req.user._id ? [] : [] } }).limit(50);
    res.json({ streams });
  } catch (err) {
    next(err);
  }
}

async function requestPayout(req, res, next) {
  try {
    const result = await payoutsService.enqueuePayouts({ minThresholdWOOD: req.body.minThreshold || 1000, batchMax: req.body.batchMax || 20 });
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

export default {
  registerNode,
  updateNode,
  hostEarnings,
  hostStreams,
  requestPayout,
};
