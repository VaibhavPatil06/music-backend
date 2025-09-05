import { Server } from 'socket.io';
import config from '../../src/config/index.js';
import jwt from 'jsonwebtoken';
import logger from '../../src/logger/index.js';
import User from '../../src/models/user.model.js';

let io;
const userSockets = new Map();

function init(server) {
  if (io) return io;
  io = new Server(server, {
    cors: {
      origin: config.get('CORS_ORIGINS', '*'),
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', async (socket) => {
    try {
      const token = socket.handshake.auth?.token || (socket.handshake.headers && socket.handshake.headers.authorization && socket.handshake.headers.authorization.split(' ')[1]);
      if (token) {
        try {
          const payload = jwt.verify(token, config.JWT_SECRET);
          const user = await User.findById(payload.sub).select('_id email roles').lean();
          if (user) {
            socket.userId = user._id.toString();
            if (!userSockets.has(socket.userId)) userSockets.set(socket.userId, new Set());
            userSockets.get(socket.userId).add(socket);
            logger.info('Socket connected for user', { userId: socket.userId });
          }
        } catch (e) {
          logger.warn('Invalid socket token', { err: e.message });
        }
      }

      socket.on('subscribe', (room) => {
        socket.join(room);
      });
      socket.on('unsubscribe', (room) => {
        socket.leave(room);
      });

      socket.on('disconnect', () => {
        if (socket.userId && userSockets.has(socket.userId)) {
          userSockets.get(socket.userId).delete(socket);
          if (userSockets.get(socket.userId).size === 0) userSockets.delete(socket.userId);
        }
      });
    } catch (err) {
      logger.error('Socket connection error', { err });
    }
  });

  return io;
}

function emitToUser(userId, event, payload) {
  const sockets = userSockets.get(userId?.toString());
  if (!sockets) return;
  for (const s of sockets) {
    s.emit(event, payload);
  }
}

function broadcast(event, payload) {
  if (!io) return;
  io.emit(event, payload);
}

function getUserSockets(userId) {
  return userSockets.get(userId?.toString()) || new Set();
}

export default {
  init,
  emitToUser,
  broadcast,
  getUserSockets,
};
export { init, emitToUser, broadcast, getUserSockets };
