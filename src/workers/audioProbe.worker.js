import ffprobe from '../lib/ffprobe/probe.js';
import Song from '../models/song.model.js';
import { analyticsQueue } from '../lib/queues/queues.js';
import logger from '../logger/index.js';

export default async function main(job) {
  const { songId, cid, uploaderId } = job.data;
  try {
    const url = cid; // In real scenario, build gateway URL
    const meta = await ffprobe(url).catch((e) => {
      logger.warn('ffprobe failed', { e: e.message, cid });
      return null;
    });
    const song = await Song.findById(songId);
    if (!song) return;
    if (!meta) {
      song.status = 'rejected';
      await song.save();
      return;
    }
    song.duration = Math.floor(meta.duration || 0);
    song.format = meta.format;
    song.bitrate = meta.bitrate;
    song.status = song.duration >= (parseInt(process.env.MIN_SONG_DURATION_SEC || '30')) ? 'published' : 'rejected';
    await song.save();
    await analyticsQueue.add('song-index', { songId: song._id.toString() });
  } catch (err) {
    logger.error('audioProbe worker error', { err });
    throw err;
  }
}
