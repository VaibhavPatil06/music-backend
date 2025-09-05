import Song from '../models/song.model.js';
import storage from '../lib/storage/ipfs.js';
import { audioProbeQueue } from '../lib/queues/queues.js';
import Host from '../models/host.model.js';
import logger from '../logger/index.js';
import mongoose from 'mongoose';

async function selectNodeRoundRobin() {
  // select any active host node (naive)
  const host = await Host.findOne({ 'nodes.status': 'active' });
  if (!host) return null;
  const node = host.nodes.find((n) => n.status === 'active');
  return node?.nodeId || null;
}

async function handleUpload({ fileStream, artworkStream, metadata, uploaderId }) {
  // validate minimal metadata
  if (!metadata || !metadata.title) throw new Error('Missing metadata.title');

  // store to IPFS
  const audioRes = await storage.addStream(fileStream, { pin: true });
  let artworkRes = null;
  if (artworkStream) {
    artworkRes = await storage.addStream(artworkStream, { pin: true });
  }

  const nodeId = await selectNodeRoundRobin();

  const song = new Song({
    title: metadata.title,
    artistId: metadata.artistId || uploaderId,
    ipfsCid: audioRes.cid,
    artworkCid: artworkRes?.cid,
    status: 'processing',
    nodeId,
    streamPrice: metadata.streamPrice || 0,
    priceMode: metadata.priceMode || 'stream',
  });

  await song.save();

  // enqueue audio probe job
  await audioProbeQueue.add('probe', { songId: song._id.toString(), cid: audioRes.cid, uploaderId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });

  return song.toObject();
}

export default { handleUpload };
