import rateLimit from 'express-rate-limit';
import config from '../config/index.js';

const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS || 60000,
  max: config.RATE_LIMIT_MAX || 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ error: 'rate_limited', message: 'Too many requests' });
  },
});

export default limiter;
