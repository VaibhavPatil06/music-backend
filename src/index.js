import 'dotenv/config';
import createApp from './app.js';
import { startWorkers } from './workers/index.js';
import config from './config/index.js';
import socket from './lib/socket/index.js';
import mongooseConnection from './lib/db/mongoose.js';
import redisClient from './lib/redis/client.js';
import logger from './logger/index.js';

const PORT = config.get('PORT', 4000);

let server;
let workersStopper;

async function start() {
  try {
    const { app, server: httpServer } = await createApp();
    server = httpServer;

    // Start HTTP server
    await new Promise((resolve) => {
      server.listen(PORT, () => {
        logger.info(`Server listening on port ${PORT}`);
        resolve();
      });
    });

    // Init socket.io
    const sio = socket.init(server);
    app.locals.socket = sio;

    // Start workers
    workersStopper = await startWorkers({ app, socket: sio });

    // handle graceful shutdown
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection', { reason });
    });
  } catch (err) {
    logger.error('Failed to start application', { err });
    process.exit(1);
  }
}

async function stop() {
  try {
    logger.info('Shutting down server...');
    if (workersStopper) {
      await workersStopper();
      logger.info('Workers stopped');
    }
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      logger.info('HTTP server closed');
    }
    await mongooseConnection.disconnect();
    logger.info('Mongoose disconnected');
    if (redisClient) {
      await redisClient.quit();
      logger.info('Redis client closed');
    }
    process.exit(0);
  } catch (err) {
    logger.error('Error during shutdown', { err });
    process.exit(1);
  }
}

start();

export default server;
export { stop };
