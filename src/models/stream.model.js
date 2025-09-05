import mongoose from 'mongoose';

const { Schema } = mongoose;

const StreamSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    songId: { type: Schema.Types.ObjectId, ref: 'Song', required: true, index: true },
    startedAt: { type: Date, default: Date.now },
    stoppedAt: { type: Date },
    duration: { type: Number },
    ip: { type: String },
    nodeId: { type: String },
    payoutProcessed: { type: Boolean, default: false, index: true },
    payoutId: { type: Schema.Types.ObjectId, ref: 'Earning' },
    metadata: { type: Object, default: {} },
  },
  { timestamps: true }
);

const Stream = mongoose.models.Stream || mongoose.model('Stream', StreamSchema);
export default Stream;
