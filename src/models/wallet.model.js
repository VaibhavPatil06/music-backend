import mongoose from 'mongoose';

const { Schema } = mongoose;

const WalletSchema = new Schema({
  address: { type: String, required: true, index: true },
  chain: { type: String, required: true },
  metadata: { type: Object, default: {} },
  linkedAt: { type: Date, default: Date.now },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  isPrimary: { type: Boolean, default: false },
});

const Wallet = mongoose.models.Wallet || mongoose.model('Wallet', WalletSchema);
export default Wallet;
export { WalletSchema };
