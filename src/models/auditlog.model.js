import mongoose from 'mongoose';

const { Schema } = mongoose;

const AuditLogSchema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  resource: { type: String },
  resourceId: { type: Schema.Types.ObjectId },
  meta: { type: Object },
  ip: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
export default AuditLog;
