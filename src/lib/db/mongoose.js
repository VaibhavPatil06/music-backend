import mongoose from 'mongoose';
import config from '../../src/config/index.js';
import logger from '../../src/logger/index.js';

const MONGO_URI = config.MONGO_URI;

mongoose.set('strictQuery', true);

mongoose.connection.on('connected', () => {
  logger.info('Mongoose connected');
});
mongoose.connection.on('error', (err) => {
  logger.error('Mongoose connection error', { err });
});
mongoose.connection.on('disconnected', () => {
  logger.info('Mongoose disconnected');
});

async function connect() {
  await mongoose.connect(MONGO_URI, {
    autoIndex: true,
    // useNewUrlParser: true, // not needed in modern mongoose
  });
  return mongoose;
}

async function disconnect() {
  await mongoose.disconnect();
}

export default { connect, disconnect, mongoose };
