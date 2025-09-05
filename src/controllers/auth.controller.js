import authService from '../services/auth.service.js';
import { registerSchema, loginSchema, changePasswordSchema, refreshSchema, walletVerifySchema } from '../validators/auth.validators.js';
import { validate } from '../middleware/validate.middleware.js';
import AuditLog from '../models/auditlog.model.js';

async function register(req, res, next) {
  try {
    const data = await registerSchema.parseAsync(req.body);
    const user = await authService.register(data);
    await AuditLog.create({ actor: user.id, action: 'user.register', resource: 'User', resourceId: user.id, meta: {} });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const data = await loginSchema.parseAsync(req.body);
    const tokens = await authService.login(data);
    // set refresh token httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken: tokens.accessToken, expiresIn: tokens.expiresIn });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) throw new Error('Refresh token required');
    const tokens = await authService.refresh(token);
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken: tokens.accessToken, expiresIn: tokens.expiresIn });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (token) await authService.revokeRefresh(token);
    res.clearCookie('refreshToken');
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ error: 'unauthorized' });
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const data = await changePasswordSchema.parseAsync(req.body);
    await authService.changePassword(req.user._id, data.oldPassword, data.newPassword);
    res.status(200).json({ ok: true });
  } catch (err) {
    next(err);
  }
}

async function walletNonce(req, res, next) {
  try {
    const { address, chain } = req.body;
    const nonce = await authService.walletNonce(address, chain);
    res.json(nonce);
  } catch (err) {
    next(err);
  }
}

async function walletVerify(req, res, next) {
  try {
    const data = await walletVerifySchema.parseAsync(req.body);
    // expects {address, message, signature}
    const result = await authService.walletVerify(data.address, data.message, data.signature);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function linkWallet(req, res, next) {
  try {
    const wallet = req.body;
    const user = await authService.linkWallet(req.user._id, wallet);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

async function unlinkWallet(req, res, next) {
  try {
    const { address } = req.body;
    const user = await authService.unlinkWallet(req.user._id, address);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export default {
  register,
  login,
  refresh,
  logout,
  me,
  changePassword,
  walletNonce,
  walletVerify,
  linkWallet,
  unlinkWallet,
};
