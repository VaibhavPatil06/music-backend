import Song from '../models/song.model.js';
import uploadsService from '../services/uploads.service.js';
import { createSongSchema, uploadMetadataSchema } from '../validators/song.validators.js';
import { validate } from '../middleware/validate.middleware.js';
import multer from '../middleware/upload.middleware.js';
import AuditLog from '../models/auditlog.model.js';

async function createSong(req, res, next) {
  try {
    const data = await createSongSchema.parseAsync(req.body);
    const song = new Song({
      title: data.title,
      artistId: req.user._id,
      splits: data.splits || [],
      status: 'pending',
    });
    await song.save();
    await AuditLog.create({ actor: req.user._id, action: 'song.created', resource: 'Song', resourceId: song._id });
    res.status(201).json({ song });
  } catch (err) {
    next(err);
  }
}

async function uploadFile(req, res, next) {
  try {
    const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : {};
    const audio = req.files?.audio?.[0];
    if (!audio) return res.status(400).json({ error: 'audio file required' });
    const artwork = req.files?.artwork?.[0];
    const song = await uploadsService.handleUpload({
      fileStream: audio.stream || audio.buffer ? streamFromBuffer(audio) : audio,
      artworkStream: artwork ? (artwork.stream || artwork.buffer ? streamFromBuffer(artwork) : artwork) : null,
      metadata: {
        ...metadata,
        artistId: req.user._id,
      },
      uploaderId: req.user._id,
    });
    await AuditLog.create({ actor: req.user._id, action: 'song.upload', resource: 'Song', resourceId: song._id });
    res.json({ song });
  } catch (err) {
    next(err);
  }
}

function streamFromBuffer(file) {
  // multer memoryStorage gives buffer
  const { Readable } = await import('stream');
  const s = new Readable();
  s.push(file.buffer);
  s.push(null);
  return s;
}

async function publishSong(req, res, next) {
  try {
    const songId = req.params.id;
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    if (song.artistId.toString() !== req.user._id.toString() && !req.user.roles.includes('Admin')) {
      return res.status(403).json({ error: 'Not allowed' });
    }
    if (!song.duration || song.duration < parseInt(process.env.MIN_SONG_DURATION_SEC || '30')) {
      return res.status(400).json({ error: 'Song duration too short or not probed yet' });
    }
    song.status = 'published';
    await song.save();
    res.json({ song });
  } catch (err) {
    next(err);
  }
}

async function tokenize(req, res, next) {
  try {
    const songId = req.params.id;
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    // create an NFT record and pin some metadata
    const metadata = req.body.metadata || { title: song.title };
    // simplistic NFT creation
    const NFTModel = (await import('../models/nft.model.js')).default;
    const nft = new NFTModel({
      tokenId: `tkn-${Date.now()}`,
      contractAddress: `0x${Math.random().toString(16).slice(2, 10)}`,
      owner: song.artistId,
      metadata,
      status: 'minted',
      mintedAt: new Date(),
    });
    await nft.save();
    song.nftId = nft._id;
    await song.save();
    res.json({ nft, song });
  } catch (err) {
    next(err);
  }
}

async function earnings(req, res, next) {
  try {
    const songId = req.params.id;
    const Earning = (await import('../models/earning.model.js')).default;
    const earnings = await Earning.find({ songId, beneficiaryUserId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ earnings });
  } catch (err) {
    next(err);
  }
}

async function payouts(req, res, next) {
  try {
    const Earning = (await import('../models/earning.model.js')).default;
    const payouts = await Earning.find({ beneficiaryUserId: req.user._id, type: 'payout' }).sort({ createdAt: -1 }).limit(50);
    res.json({ payouts });
  } catch (err) {
    next(err);
  }
}

export default {
  createSong,
  uploadFile,
  publishSong,
  tokenize,
  earnings,
  payouts,
};
