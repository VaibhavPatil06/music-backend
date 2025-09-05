import logger from '../logger/index.js';

export default function errorHandler(err, req, res, next) {
  logger.error('Unhandled error', { err: err.message, stack: err.stack });
  if (err.name === 'ValidationError' || err.name === 'ZodError') {
    return res.status(400).json({ error: 'validation_error', message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'duplicate_key', message: err.message });
  }
  if (err.message && err.message.includes('Unauthorized')) {
    return res.status(401).json({ error: 'unauthorized', message: err.message });
  }
  res.status(500).json({ error: 'internal_error', message: err.message || 'Internal Server Error' });
}
