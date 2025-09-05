import NFT from '../models/nft.model.js';
import AuditLog from '../models/auditlog.model.js';

async function getNFT(req, res, next) {
  try {
    const { contract, tokenId } = req.params;
    const nft = await NFT.findOne({ contractAddress: contract, tokenId }).populate('owner', 'displayName email');
    if (!nft) return res.status(404).json({ error: 'Not found' });
    res.json({ nft });
  } catch (err) {
    next(err);
  }
}

async function transferRecord(req, res, next) {
  try {
    const { contract, tokenId } = req.params;
    const { from, to, txHash } = req.body;
    const nft = await NFT.findOne({ contractAddress: contract, tokenId });
    if (!nft) return res.status(404).json({ error: 'Not found' });
    nft.owner = to;
    await nft.save();
    // record transfer event (simple audit)
    await AuditLog.create({ actor: req.user._id, action: 'nft.transfer', resource: 'NFT', resourceId: nft._id, meta: { from, to, txHash } });
    res.json({ nft });
  } catch (err) {
    next(err);
  }
}

export default { getNFT, transferRecord };
