import { create } from 'ipfs-http-client';
import config from '../../src/config/index.js';
import logger from '../../src/logger/index.js';

let client;
let initialized = false;

async function init({ apiUrl = config.IPFS_API_URL } = {}) {
  if (initialized) return client;
  try {
    client = create({ url: apiUrl });
    initialized = true;
    logger.info('IPFS client initialized', { apiUrl });
    return client;
  } catch (err) {
    logger.error('Failed to init IPFS client, using stub', { err });
    // fallback to stub implementation
    client = null;
    initialized = true;
    return null;
  }
}

async function addBuffer(buffer, { pin = true, metadata = {} } = {}) {
  await init();
  if (client) {
    const result = await client.add({ content: buffer });
    if (pin && client.pin) {
      try {
        await client.pin.add(result.cid);
      } catch (e) {
        // ignore
      }
    }
    return { cid: result.cid.toString(), size: result.size, path: result.path || result.cid.toString() };
  }
  // Stub
  const cid = `bafkrei${Buffer.from(String(Date.now())).toString('hex')}`;
  return { cid, size: buffer.length, path: cid };
}

async function addStream(stream, opts = {}) {
  // collects into buffer (not ideal for large uploads but acceptable for demo)
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  return addBuffer(buffer, opts);
}

async function * get(cid) {
  await init();
  if (client) {
    for await (const file of client.cat(cid)) {
      yield file;
    }
    return;
  }
  // stub: yield nothing
}

async function pin(cid) {
  await init();
  if (config.IPFS_PIN_PROVIDER === 'none') {
    logger.info('Pin provider is none; skipping pin', { cid });
    return { success: true, provider: 'none' };
  }
  if (client && client.pin) {
    try {
      await client.pin.add(cid);
      return { success: true, provider: 'ipfs-http-client' };
    } catch (err) {
      logger.error('IPFS pin error', { err, cid });
      return { success: false, provider: 'ipfs-http-client', error: err.message };
    }
  }
  // stub response
  logger.info('Pin stubbed', { cid });
  return { success: true, provider: 'stub', pinId: `pin-${cid}` };
}

function isInitialized() {
  return initialized;
}

export default {
  init,
  addBuffer,
  addStream,
  get,
  pin,
  isInitialized,
};
export { init, addBuffer, addStream, get, pin, isInitialized };
