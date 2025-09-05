import Song from '../models/song.model.js';
import Playlist from '../models/playlist.model.js';
import Stream from '../models/stream.model.js';
import AuditLog from '../models/auditlog.model.js';
import { streamStartSchema, streamStopSchema } from '../validators/user.validators.js';
import rewardsService from '../services/rewards.service.js';
import { analyticsQueue } from '../lib/queues/queues.js';
import mongoose from 'mongoose';

async function getLibrary(req, res, next) {
  try {
    const songs = await Song.find({ artistId: req.user._id }).limit(50);
    res.json({ songs });
  } catch (err) {
    next(err);
  }
}

async function createPlaylist(req, res, next) {
  try {
    const data = req.body;
    const pl = new Playlist({ userId: req.user._id, title: data.title, tracks: data.tracks || [] });
    await pl.save();
    res.status(201).json({ playlist: pl });
  } catch (err) {
    next(err);
  }
}

async function getPlaylists(req, res, next) {
  try {
    const pls = await Playlist.find({ userId: req.user._id });
    res.json({ playlists: pls });
  } catch (err) {
    next(err);
  }
}

async function updatePlaylist(req, res, next) {
  try {
    const pl = await Playlist.findOne({ _id: req.params.id, userId: req.user._id });
    if (!pl) return res.status(404).json({ error: 'Not found' });
    Object.assign(pl, req.body);
    await pl.save();
    res.json({ playlist: pl });
  } catch (err) {
    next(err);
  }
}

async function deletePlaylist(req, res, next) {
  try {
    await Playlist.deleteOne({ _id: req.params.id, userId: req.user._id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

async function streamStart(req, res, next) {
  try {
    const data = await streamStartSchema.parseAsync(req.body);
    const stream = new Stream({
      userId: req.user._id,
      songId: data.songId,
      startedAt: new Date(),
      ip: req.ip,
      nodeId: data.nodeId || null,
    });
    await stream.save();
    // emit socket to artist
    const Song = (await import('../models/song.model.js')).default;
    const song = await Song.findById(data.songId);
    const socket = req.app.locals.socket;
    if (socket && song) {
      socket.emitToUser(song.artistId?.toString(), 'stream.started', { streamId: stream._id.toString(), songId: song._id.toString() });
    }
    await analyticsQueue.add('stream-start', { streamId: stream._id.toString() });
    await AuditLog.create({ actor: req.user._id, action: 'stream.start', resource: 'Stream', resourceId: stream._id, ip: req.ip });
    res.json({ streamId: stream._id });
  } catch (err) {
    next(err);
  }
}

async function streamStop(req, res, next) {
  try {
    const data = await streamStopSchema.parseAsync(req.body);
    const stream = await Stream.findById(data.streamId);
    if (!stream) return res.status(404).json({ error: 'Stream not found' });
    stream.stoppedAt = new Date();
    stream.duration = data.duration || (stream.stoppedAt - stream.startedAt) / 1000;
    await stream.save();
    // enqueue rewards distribution
    await analyticsQueue.add('process-stream-rewards', { streamId: stream._id.toString() });
    res.json({ ok: true, stream });
  } catch (err) {
    next(err);
  }
}

async function getRewardsOverview(req, res, next) {
  try {
    const Earning = (await import('../models/earning.model.js')).default;
    const rows = await Earning.aggregate([
      { $match: { beneficiaryUserId: req.user._id } },
      { $group: { _id: '$month', total: { $sum: '$amountWOOD' } } },
      { $sort: { _id: -1 } },
    ]);
    res.json({ overview: rows });
  } catch (err) {
    next(err);
  }
}

export default {
  getLibrary,
  createPlaylist,
  getPlaylists,
  updatePlaylist,
  deletePlaylist,
  streamStart,
  streamStop,
  getRewardsOverview,
};
