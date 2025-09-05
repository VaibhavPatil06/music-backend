import config from '../config/index.js';
import ipfs from '../lib/storage/ipfs.js';
import logger from '../logger/index.js';

async function pin(cid, options = {}) {
  const provider = config.IPFS_PIN_PROVIDER || 'none';
  try {
    if (provider === 'none') {
      logger.info('IPFS pin skipped (none)');
      return { success: true, provider: 'none' };
    }
    // delegate to ipfs adapter
    const res = await ipfs.pin(cid);
    return { success: res.success, provider: res.provider, pinId: res.pinId || null, info: res };
  } catch (err) {
    logger.error('ipfsPin failed', { err, cid });
    throw err;
  }
}

export default { pin };
