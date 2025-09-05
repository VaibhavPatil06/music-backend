import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config/index.js';

const { Schema } = mongoose;

const RefreshTokenSchema = new Schema({
  token: String,
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date,
});

const WalletSubSchema = new Schema({
  address: String,
  chain: String,
  linkedAt: Date,
  walletId: String,
});

const UserSchema = new Schema(
  {
    email: { type: String, unique: true, lowercase: true, index: true, sparse: true },
    passwordHash: { type: String, select: false },
    displayName: { type: String, required: true },
    roles: { type: [String], enum: ['Artist', 'Host', 'Owner', 'Admin', 'User'], default: ['User'] },
    earningsBalance: { type: Number, default: 0 },
    credits: { type: Number, default: 0 },
    wallets: { type: [WalletSubSchema], default: [] },
    refreshTokens: { type: [RefreshTokenSchema], select: false },
  },
  { timestamps: true }
);

UserSchema.methods.setPassword = async function (plain) {
  const saltRounds = config.SALT_ROUNDS || 10;
  this.passwordHash = await bcrypt.hash(plain, saltRounds);
};

UserSchema.methods.validatePassword = async function (plain) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(plain, this.passwordHash);
};

UserSchema.methods.addWallet = function (walletObj) {
  const exists = this.wallets.some((w) => w.address.toLowerCase() === walletObj.address.toLowerCase());
  if (!exists) {
    this.wallets.push({ ...walletObj, linkedAt: new Date() });
  }
  return this;
};

UserSchema.methods.removeWallet = function (address) {
  this.wallets = this.wallets.filter((w) => w.address.toLowerCase() !== address.toLowerCase());
  return this;
};

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;
export { UserSchema };
