import ffmpeg from 'fluent-ffmpeg';
import config from '../../src/config/index.js';
import logger from '../../src/logger/index.js';

if (config.FFPROBE_PATH) {
  ffmpeg.setFfprobePath(config.FFPROBE_PATH);
}

export default function probe(urlOrPath, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    let finished = false;
    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      reject(new Error('ffprobe timeout'));
    }, timeoutMs);

    ffmpeg.ffprobe(urlOrPath, (err, metadata) => {
      clearTimeout(timer);
      if (finished) return;
      finished = true;
      if (err) {
        logger.error('ffprobe error', { err, urlOrPath });
        return reject(err);
      }
      try {
        const format = metadata.format || {};
        const streams = metadata.streams || [];
        const audio = streams.find((s) => s.codec_type === 'audio') || streams[0] || {};
        const duration = parseFloat(format.duration || audio.duration || 0) || 0;
        const bitrate = Math.round((format.bit_rate ? parseInt(format.bit_rate, 10) : 0) / 1000) || 0;
        const sampleRate = audio.sample_rate ? parseInt(audio.sample_rate, 10) : undefined;
        const channels = audio.channels || undefined;
        resolve({
          duration,
          format: format.format_name || 'unknown',
          bitrate,
          sampleRate,
          channels,
        });
      } catch (e) {
        reject(e);
      }
    });
  });
}
