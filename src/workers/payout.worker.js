import payoutService from '../services/payout.service.js';
import logger from '../logger/index.js';

export default async function main(job) {
  try {
    if (job.name === 'payout-batch') {
      await payoutService.processPayoutBatch(job);
    }
  } catch (err) {
    logger.error('payout worker error', { err });
    throw err;
  }
}
