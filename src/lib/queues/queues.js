import { Queue, Worker, QueueScheduler } from 'bullmq';
import { createRedisForBull } from '../redis/client.js';
import config from '../../src/config/index.js';
import path from 'path';
import logger from '../../src/logger/index.js';

const connection = createRedisForBull();

function createQueue(name) {
  return new Queue(name, { connection });
}

export const audioProbeQueue = createQueue('audio-probe');
export const analyticsQueue = createQueue('analytics');
export const payoutQueue = createQueue('payouts');
export const storagePinQueue = createQueue('storage-pin');

const schedulers = new Map();
const workers = new Map();

export async function createWorkers(app, socket) {
  // create schedulers
  for (const q of [audioProbeQueue, analyticsQueue, payoutQueue, storagePinQueue]) {
    const s = new QueueScheduler(q.name, { connection });
    schedulers.set(q.name, s);
  }

  // audio probe worker
  const audioWorker = new Worker(
    audioProbeQueue.name,
    path.resolve('src/workers/audioProbe.worker.js'),
    { connection, concurrency: 3 }
  );
  workers.set('audio-probe', audioWorker);

  const analyticsWorker = new Worker(
    analyticsQueue.name,
    path.resolve('src/workers/analytics.worker.js'),
    { connection, concurrency: 2 }
  );
  workers.set('analytics', analyticsWorker);

  const payoutWorker = new Worker(
    payoutQueue.name,
    path.resolve('src/workers/payout.worker.js'),
    { connection, concurrency: 1 }
  );
  workers.set('payouts', payoutWorker);

  const storageWorker = new Worker(
    storagePinQueue.name,
    path.resolve('src/workers/storagePin.worker.js'),
    { connection, concurrency: 2 }
  );
  workers.set('storage-pin', storageWorker);

  // attach simple logging
  for (const [name, w] of workers) {
    w.on('completed', (job) => logger.info(`Worker ${name} completed job ${job.id}`));
    w.on('failed', (job, err) => logger.error(`Worker ${name} failed job ${job.id}`, { err }));
  }

  return async function stopAll() {
    for (const w of workers.values()) {
      await w.close();
    }
    for (const s of schedulers.values()) {
      await s.close();
    }
    await connection.quit();
  };
}
