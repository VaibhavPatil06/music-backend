import rewardsService from '../services/rewards.service.js';
import Stream from '../models/stream.model.js';
import Song from '../models/song.model.js';
import logger from '../logger/index.js';

export default async function main(job) {
  const { name } = job;
  if (job.name === 'process-stream-rewards') {
    const { streamId } = job.data;
    const stream = await Stream.findById(streamId);
    if (!stream) return;
    const song = await Song.findById(stream.songId);
    if (!song) return;
    const amount = song.streamPrice || 0;
    await rewardsService.distributeStreamRewards({ streamId: stream._id, songId: song._id, durationSec: stream.duration || 0, nodeId: stream.nodeId, amountWOOD: amount });
  } else if (job.name === 'stream-start') {
    // placeholder analytics handling
    logger.info('analytics stream-start', { data: job.data });
  } else if (job.name === 'song-index') {
    logger.info('index song', { data: job.data });
  }
}
