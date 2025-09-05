import mongoose from 'mongoose';

const { Schema } = mongoose;

const EarningSchema = new Schema({
  type: { type: String, enum: ['stream', 'purchase', 'royalty', 'host', 'platform', 'payout'], required: true },
  amountWOOD: { type: Number, required: true },
  currency: { type: String, default: 'WOOD' },
  songId: { type: Schema.Types.ObjectId, ref: 'Song' },
  streamId: { type: Schema.Types.ObjectId, ref: 'Stream' },
  beneficiaryUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  beneficiaryWallet: { type: Object },
  month: { type: String, index: true },
  createdAt: { type: Date, default: Date.now },
  txReference: { type: String },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
});

const Earning = mongoose.models.Earning || mongoose.model('Earning', EarningSchema);
export default Earning;
