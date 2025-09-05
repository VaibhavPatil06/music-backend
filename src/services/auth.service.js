import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import crypto from 'crypto';
import logger from '../logger/index.js';
import redisClient from '../lib/redis/client.js';

const redis = redisClient;

// token lifetimes
const ACCESS_EXPIRES_IN = '15m';
const REFRESH_EXPIRES_DAYS = 30;

function signAccessToken(payload) {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: `${REFRESH_EXPIRES_DAYS}d` });
}

async function register({ email, password, displayName }) {
  const existing = await User.findOne({ email }).lean();
  if (existing) throw new Error('Email already in use');
  const user = new User({ email, displayName });
  await user.setPassword(password);
  await user.save();
  return {
    id: user._id,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles,
  };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash +refreshTokens');
  if (!user) throw new Error('Invalid credentials');
  const ok = await user.validatePassword(password);
  if (!ok) throw new Error('Invalid credentials');

  const accessToken = signAccessToken({ sub: user._id.toString(), roles: user.roles });
  const refreshToken = signRefreshToken({ sub: user._id.toString() });

  // store refresh token
  user.refreshTokens = user.refreshTokens || [];
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
  user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), expiresAt });
  await user.save();

  return { accessToken, refreshToken, expiresIn: ACCESS_EXPIRES_IN };
}

async function refresh(refreshToken) {
  try {
    const payload = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
    const userId = payload.sub;
    const user = await User.findById(userId).select('+refreshTokens');
    if (!user) throw new Error('Invalid refresh token');

    const found = (user.refreshTokens || []).find((t) => t.token === refreshToken);
    if (!found) throw new Error('Refresh token revoked');

    // rotate
    user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
    const newRefreshToken = signRefreshToken({ sub: userId });
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({ token: newRefreshToken, createdAt: new Date(), expiresAt });
    await user.save();

    const accessToken = signAccessToken({ sub: userId, roles: user.roles });
    return { accessToken, refreshToken: newRefreshToken, expiresIn: ACCESS_EXPIRES_IN };
  } catch (err) {
    logger.warn('Refresh failed', { err: err.message });
    throw new Error('Invalid refresh token');
  }
}

async function revokeRefresh(token) {
  try {
    const payload = jwt.decode(token);
    if (!payload || !payload.sub) return;
    const user = await User.findById(payload.sub).select('+refreshTokens');
    if (!user) return;
    user.refreshTokens = (user.refreshTokens || []).filter((t) => t.token !== token);
    await user.save();
  } catch (err) {
    // no-op
  }
}

async function changePassword(userId, oldPassword, newPassword) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new Error('User not found');
  const ok = await user.validatePassword(oldPassword);
  if (!ok) throw new Error('Invalid current password');
  await user.setPassword(newPassword);
  await user.save();
  return true;
}

async function walletNonce(address, chain = 'ethereum') {
  const nonce = crypto.randomBytes(16).toString('hex');
  const key = `nonce:${address.toLowerCase()}:${chain}:${nonce}`;
  await redis.set(key, '1', 'EX', 300);
  const message = `Decentrawood signing nonce: ${nonce}`;
  return { message, nonce, key };
}

import { ethers } from 'ethers';

async function walletVerify(address, message, signature) {
  try {
    const signerAddr = ethers.utils.verifyMessage(message, signature);
    if (signerAddr.toLowerCase() !== address.toLowerCase()) {
      throw new Error('Signature does not match address');
    }
    // find or create user by wallet
    let user = await User.findOne({ 'wallets.address': address });
    if (!user) {
      // create new user
      user = new User({ displayName: `wallet-${address.slice(2, 8)}` });
      user.addWallet({ address, chain: 'ethereum', walletId: crypto.randomUUID() });
      await user.save();
    } else {
      const exists = user.wallets.some((w) => w.address.toLowerCase() === address.toLowerCase());
      if (!exists) {
        user.addWallet({ address, chain: 'ethereum', walletId: crypto.randomUUID() });
        await user.save();
      }
    }
    const accessToken = signAccessToken({ sub: user._id.toString(), roles: user.roles });
    const refreshToken = signRefreshToken({ sub: user._id.toString() });
    user.refreshTokens = user.refreshTokens || [];
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), expiresAt });
    await user.save();
    return { user: { id: user._id, displayName: user.displayName, wallets: user.wallets }, accessToken, refreshToken };
  } catch (err) {
    throw new Error('Wallet verification failed: ' + err.message);
  }
}

async function linkWallet(userId, walletObj) {
  const user = await User.findById(userId).select('+wallets');
  if (!user) throw new Error('User not found');
  user.addWallet(walletObj);
  await user.save();
  return user;
}

async function unlinkWallet(userId, address) {
  const user = await User.findById(userId).select('+wallets');
  if (!user) throw new Error('User not found');
  user.removeWallet(address);
  await user.save();
  return user;
}

export default {
  register,
  login,
  refresh,
  revokeRefresh,
  changePassword,
  walletNonce,
  walletVerify,
  linkWallet,
  unlinkWallet,
  signAccessToken,
  signRefreshToken,
};
export { signAccessToken, signRefreshToken };
