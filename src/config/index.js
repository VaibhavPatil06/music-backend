import process from 'process';

function parseValue(value) {
  if (value === undefined) return undefined;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^\d+$/.test(value)) return parseInt(value, 10);
  if (value.includes(',')) return value.split(',').map((v) => v.trim());
  return value;
}

const requiredInNonTest = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'MONGO_URI',
  'REDIS_URL',
];

const config = {
  get(key, defaultValue) {
    const raw = process.env[key];
    const parsed = raw === undefined ? undefined : parseValue(raw);
    if (parsed === undefined) return defaultValue;
    return parsed;
  },
  // constants
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/decentrawood',
  REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  IPFS_API_URL: process.env.IPFS_API_URL || 'http://127.0.0.1:5001',
  JWT_SECRET: process.env.JWT_SECRET || 'change_this_secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'change_refresh_secret',
  PORT: parseInt(process.env.PORT || '4000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  IPFS_PIN_PROVIDER: process.env.IPFS_PIN_PROVIDER || 'none',
  FFPROBE_PATH: process.env.FFPROBE_PATH || '',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  HOST_SHARE_BIPS: parseInt(process.env.HOST_SHARE_BIPS || '1000', 10),
  NFT_OWNER_BIPS: parseInt(process.env.NFT_OWNER_BIPS || '5000', 10),
  PLATFORM_ACCOUNT_ID: process.env.PLATFORM_ACCOUNT_ID || '000000000000000000000000',
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  MIN_SONG_DURATION_SEC: parseInt(process.env.MIN_SONG_DURATION_SEC || '30', 10),
  SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS || '10', 10),
  MAX_UPLOAD_MB: parseInt(process.env.MAX_UPLOAD_MB || '50', 10),
  get,
};

function get(key, defaultValue) {
  return config.get(key, defaultValue);
}

// validate required env
if (config.NODE_ENV !== 'test') {
  for (const k of requiredInNonTest) {
    if (!process.env[k]) {
      console.warn(`Environment variable ${k} is not set. Using default may be insecure.`);
    }
  }
}

export default config;
