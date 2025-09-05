import winston from 'winston';
import expressWinston from 'express-winston';
import config from '../config/index.js';
import fs from 'fs';
import path from 'path';

const logsDir = path.resolve('logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

const logger = winston.createLogger({
  level: config.get('LOG_LEVEL', 'info'),
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.printf((info) => {
      const { timestamp, level, message, ...rest } = info;
      return `${timestamp} [${level.toUpperCase()}]: ${message} ${Object.keys(rest).length ? JSON.stringify(rest) : ''}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: path.join(logsDir, 'app.log') }),
  ],
  exitOnError: false,
});

const requestLogger = expressWinston.logger({
  winstonInstance: logger,
  meta: true,
  msg: '{{req.method}} {{req.url}} {{res.statusCode}} - {{res.responseTime}}ms',
  expressFormat: false,
  colorize: false,
  ignoreRoute: function (req, res) {
    return false;
  },
  dynamicMeta: (req, res) => {
    return {
      userId: req.user ? req.user._id : undefined,
      ip: req.ip,
    };
  },
});

const stream = {
  write: (message) => {
    logger.info(message.trim());
  },
};

export default logger;
export { requestLogger as expressWinstonMiddleware, stream };
