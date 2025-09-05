import mongoose from 'mongoose';

const { Schema } = mongoose;

const NFTSchema = new Schema({
  tokenId: { type: String, index: true, required: true },
  contractAddress: { type: String, index: true, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User' },
  metadata: {
    title: String,
    description: String,
    imageCid: String,
    externalUrl: String,
    attributes: { type: [Object], default: [] },
  },
  royaltyBips: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  mintedAt: Date,
  status: { type: String, enum: ['minted', 'pending', 'burned'], default: 'pending' },
});

NFTSchema.index({ contractAddress: 1, tokenId: 1 }, { unique: true });

const NFT = mongoose.models.NFT || mongoose.model('NFT', NFTSchema);
export default NFT;
