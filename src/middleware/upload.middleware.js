import multer from 'multer';
import config from '../config/index.js';

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const allowedAudio = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/flac'];
  const allowedImage = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (file.fieldname === 'audio') {
    cb(null, allowedAudio.includes(file.mimetype));
  } else if (file.fieldname === 'artwork') {
    cb(null, allowedImage.includes(file.mimetype));
  } else {
    cb(null, false);
  }
}

const limits = { fileSize: (config.MAX_UPLOAD_MB || 50) * 1024 * 1024 };

const upload = multer({ storage, fileFilter, limits });

export default upload;
