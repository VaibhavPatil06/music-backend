import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger/swaggerSpec.js';
import routes from './routes/index.js';
import config from './config/index.js';
import requestLogger from './middleware/requestLogger.middleware.js';
import errorHandler from './middleware/error.middleware.js';
import rateLimiter from './middleware/rateLimiter.middleware.js';
import logger from './logger/index.js';
import { json, urlencoded } from 'express';

export default async function createApp() {
  const app = express();

  app.use(json({ limit: '10mb' }));
  app.use(urlencoded({ extended: true }));

  app.use(helmet());
  app.use(
    cors({
      origin: config.get('CORS_ORIGINS', '*'),
    })
  );

  app.use(rateLimiter);
  app.use(requestLogger);

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api', routes);

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: Date.now(),
    });
  });

  app.use(errorHandler);

  const server = http.createServer(app);

  return { app, server };
}
