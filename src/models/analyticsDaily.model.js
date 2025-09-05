import mongoose from 'mongoose';

const { Schema } = mongoose;

const AnalyticsDailySchema = new Schema({
  date: { type: Date, required: true, index: true },
  songId: { type: Schema.Types.ObjectId, ref: 'Song', required: true, index: true },
  plays: { type: Number, default: 0 },
  uniqueListeners: { type: Number, default: 0 },
  revenueWOOD: { type: Number, default: 0 },
  hostRevenueWOOD: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

AnalyticsDailySchema.index({ date: 1, songId: 1 }, { unique: true });

const AnalyticsDaily = mongoose.models.AnalyticsDaily || mongoose.model('AnalyticsDaily', AnalyticsDailySchema);
export default AnalyticsDaily;
