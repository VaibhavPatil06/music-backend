import User from '../models/user.model.js';
import Earning from '../models/earning.model.js';
import mongoose from 'mongoose';
import { payoutQueue } from '../lib/queues/queues.js';
import logger from '../logger/index.js';

async function enqueuePayouts({ minThresholdWOOD = 1000, batchMax = 50 }) {
  const users = await User.find({ earningsBalance: { $gte: minThresholdWOOD } }).limit(1000).lean();
  const batches = [];
  for (let i = 0; i < users.length; i += batchMax) {
    batches.push(users.slice(i, i + batchMax));
  }
  for (const batch of batches) {
    const payload = batch.map((u) => ({ userId: u._id.toString(), amount: u.earningsBalance }));
    await payoutQueue.add('payout-batch', { batch: payload }, { attempts: 3 });
  }
  return { enqueuedBatches: batches.length };
}

async function processPayoutBatch(job) {
  const { batch } = job.data;
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    for (const item of batch) {
      const user = await User.findById(item.userId).session(session);
      if (!user) continue;
      if (user.earningsBalance < item.amount) continue;
      user.earningsBalance -= item.amount;
      await user.save({ session });
      const earning = new Earning({
        type: 'payout',
        amountWOOD: item.amount,
        beneficiaryUserId: user._id,
        status: 'completed',
        createdAt: new Date(),
      });
      await earning.save({ session });
    }
    await session.commitTransaction();
    session.endSession();
    return { ok: true };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    logger.error('processPayoutBatch error', { err });
    throw err;
  }
}

export default { enqueuePayouts, processPayoutBatch };
export { enqueuePayouts, processPayoutBatch };
