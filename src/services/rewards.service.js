import Song from '../models/song.model.js';
import NFT from '../models/nft.model.js';
import User from '../models/user.model.js';
import Earning from '../models/earning.model.js';
import Stream from '../models/stream.model.js';
import Host from '../models/host.model.js';
import AuditLog from '../models/auditlog.model.js';
import mongoose from 'mongoose';
import config from '../config/index.js';
import logger from '../logger/index.js';

/**
 * deterministic rounding using largest remainder method
 */
function computeAmounts(total, bipsArray) {
  const factors = bipsArray.map((b) => (total * b) / 10000 * (b / b)); // dummy to preserve index
  const raw = bipsArray.map((b) => (total * b) / 10000);
  const floored = raw.map((r) => Math.floor(r));
  let remainder = total - floored.reduce((a, b) => a + b, 0);
  // distribute remainder to largest fractional parts
  const fractional = raw.map((r, i) => ({ idx: i, frac: r - floored[i] }));
  fractional.sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < remainder; i++) {
    floored[fractional[i % fractional.length].idx]++;
  }
  return floored;
}

async function distributeStreamRewards({ streamId, songId, durationSec = 0, nodeId = null, amountWOOD = 0 }) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const stream = await Stream.findById(streamId).session(session);
    if (!stream) throw new Error('Stream not found');
    if (stream.payoutProcessed) {
      await session.commitTransaction();
      session.endSession();
      return { distributed: [], message: 'already_processed' };
    }

    const song = await Song.findById(songId).session(session);
    if (!song) throw new Error('Song not found');

    // build beneficiaries array with bips
    const total = Math.max(0, Math.floor(amountWOOD));
    const bips = [];

    // nft owner
    let nftOwner = null;
    if (song.nftId) {
      const nft = await NFT.findById(song.nftId).session(session);
      if (nft && nft.owner) {
        nftOwner = nft.owner;
        bips.push({ beneficiary: nftOwner.toString(), bips: config.NFT_OWNER_BIPS || 5000 });
      }
    }

    // artist splits
    const splits = song.splits || [];
    for (const s of splits) {
      if (s.beneficiaryUserId) {
        bips.push({ beneficiary: s.beneficiaryUserId.toString(), bips: Math.round((s.percentage / 100) * 10000) });
      } else if (s.beneficiaryWallet) {
        bips.push({ beneficiary: s.beneficiaryWallet.address, bips: Math.round((s.percentage / 100) * 10000), wallet: s.beneficiaryWallet });
      }
    }

    // host share
    const hostBips = config.HOST_SHARE_BIPS || 1000;
    if (nodeId) {
      const host = await Host.findOne({ 'nodes.nodeId': nodeId }).session(session);
      if (host) {
        bips.push({ beneficiary: host.userId.toString(), bips: hostBips });
      } else {
        // platform fallback
        bips.push({ beneficiary: config.PLATFORM_ACCOUNT_ID, bips: hostBips });
      }
    } else {
      bips.push({ beneficiary: config.PLATFORM_ACCOUNT_ID, bips: hostBips });
    }

    // platform remainder bips to fill out if sums < 10000
    const sumBips = bips.reduce((s, x) => s + x.bips, 0);
    if (sumBips < 10000) {
      bips.push({ beneficiary: config.PLATFORM_ACCOUNT_ID, bips: 10000 - sumBips });
    }

    const bipsArray = bips.map((b) => b.bips);
    const amounts = computeAmounts(total, bipsArray);

    const createdEarningIds = [];
    let distributedTotal = 0;
    for (let i = 0; i < bips.length; i++) {
      const entry = bips[i];
      const amt = amounts[i];
      if (amt <= 0) continue;
      distributedTotal += amt;
      const earning = new Earning({
        type: 'stream',
        amountWOOD: amt,
        songId: song._id,
        streamId: stream._id,
        beneficiaryUserId: mongoose.Types.ObjectId.isValid(entry.beneficiary) && entry.beneficiary.length === 24 ? entry.beneficiary : undefined,
        beneficiaryWallet: entry.wallet || undefined,
        month: new Date().toISOString().slice(0, 7),
        status: 'completed',
      });
      await earning.save({ session });
      createdEarningIds.push(earning._id);

      if (earning.beneficiaryUserId) {
        await User.updateOne({ _id: earning.beneficiaryUserId }, { $inc: { earningsBalance: amt } }, { session });
      } else {
        // platform or wallet beneficiary: no user update for wallets or platform placeholder
      }

      await AuditLog.create(
        [
          {
            actor: stream.userId,
            action: 'reward.distributed',
            resource: 'Stream',
            resourceId: stream._id,
            meta: { songId: song._id, amount: amt, beneficiary: entry.beneficiary },
            ip: stream.ip,
          },
        ],
        { session }
      );
    }

    // mark stream processed
    stream.payoutProcessed = true;
    await stream.save({ session });

    await session.commitTransaction();
    session.endSession();

    return { distributedIds: createdEarningIds, distributedTotal };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    logger.error('distributeStreamRewards error', { err });
    throw err;
  }
}

export default {
  distributeStreamRewards,
  computeAmounts,
};
export { distributeStreamRewards, computeAmounts };
