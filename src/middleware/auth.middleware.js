import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User from '../models/user.model.js';

export default async function authMiddleware(req, res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : null;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const payload = jwt.verify(token, config.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash -refreshTokens');
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized', message: err.message });
  }
}
