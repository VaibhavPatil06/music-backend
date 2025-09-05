import storage from '../lib/storage/ipfs.js';
import Song from '../models/song.model.js';

async function presign(req, res, next) {
  try {
    // In real implementation, generate a pre-signed direct upload URL to IPFS gateway or S3.
    // Here we return recommended upload metadata and an endpoint (ipfs api).
    const uploadInfo = {
      url: req.app.get('ipfsApiUrl') || storage.init?.apiUrl || 'http://127.0.0.1:5001/api/v0/add',
      headers: { 'Content-Type': 'application/octet-stream' },
      method: 'POST',
    };
    res.json({ upload: uploadInfo });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const { cid } = req.body;
    if (!cid) return res.status(400).json({ error: 'cid required' });
    // Here, we don't actually delete from IPFS; just update Song docs that reference it.
    await Song.updateMany({ ipfsCid: cid }, { $unset: { ipfsCid: '' } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export default { presign, remove };
