import ipfsPinService from '../services/ipfsPin.service.js';
import logger from '../logger/index.js';

export default async function main(job) {
  const { cid } = job.data;
  try {
    const res = await ipfsPinService.pin(cid);
    return res;
  } catch (err) {
    logger.error('pin worker error', { err });
    throw err;
  }
}
