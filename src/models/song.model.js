import mongoose from 'mongoose';
import { WalletSchema } from './wallet.model.js';

const { Schema } = mongoose;

const SplitSchema = new Schema({
  beneficiaryUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  beneficiaryWallet: { type: WalletSchema },
  percentage: { type: Number, required: true, min: 0, max: 100 },
});

const SongSchema = new Schema(
  {
    title: { type: String, required: true, index: true },
    artistId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ipfsCid: { type: String, index: true },
    artworkCid: { type: String },
    nodeId: { type: String, index: true },
    duration: { type: Number },
    format: { type: String },
    bitrate: { type: Number },
    splits: { type: [SplitSchema], default: [] },
    streamPrice: { type: Number, default: 0 },
    priceMode: { type: String, enum: ['free', 'stream', 'purchase'], default: 'stream' },
    nftId: { type: Schema.Types.ObjectId, ref: 'NFT', index: true, sparse: true },
    stats: {
      plays: { type: Number, default: 0 },
      downloads: { type: Number, default: 0 },
      lastPlayed: Date,
      listeners: { type: Number, default: 0 },
    },
    status: { type: String, enum: ['pending', 'published', 'rejected', 'processing'], default: 'pending' },
  },
  { timestamps: true }
);

SongSchema.statics.validateSplits = function (splits) {
  const total = splits.reduce((s, it) => s + (it.percentage || 0), 0);
  return Math.abs(total - 100) < 1e-6;
};

SongSchema.pre('save', function (next) {
  if (this.splits && this.splits.length) {
    const total = this.splits.reduce((s, it) => s + (it.percentage || 0), 0);
    if (Math.round(total) !== 100) {
      return next(new Error('Splits percentages must total 100'));
    }
  }
  return next();
});

const Song = mongoose.models.Song || mongoose.model('Song', SongSchema);
export default Song;
