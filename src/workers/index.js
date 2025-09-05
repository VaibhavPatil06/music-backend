import { createWorkers } from '../lib/queues/queues.js';
import path from 'path';
import logger from '../logger/index.js';

export async function startWorkers({ app, socket }) {
  const stop = await createWorkers(app, socket);
  logger.info('Workers started');
  return stop;
}
