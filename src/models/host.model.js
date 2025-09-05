import mongoose from 'mongoose';

const { Schema } = mongoose;

const NodeSchema = new Schema({
  nodeId: { type: String, required: true },
  storageGB: Number,
  bandwidth: Number,
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  lastHeartbeat: Date,
  ipfsPeerId: String,
  createdAt: { type: Date, default: Date.now },
});

const HostSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  nodes: { type: [NodeSchema], default: [] },
  earningsBalance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

HostSchema.methods.registerNode = function (nodeObj) {
  this.nodes.push(nodeObj);
  return this.save();
};

HostSchema.methods.updateNode = function (nodeId, updates) {
  const node = this.nodes.find((n) => n.nodeId === nodeId);
  if (!node) throw new Error('Node not found');
  Object.assign(node, updates);
  return this.save();
};

const Host = mongoose.models.Host || mongoose.model('Host', HostSchema);
export default Host;
