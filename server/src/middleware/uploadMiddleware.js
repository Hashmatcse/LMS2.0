const multer = require('multer');

// Store files in memory temporarily, we'll stream them to Cloudinary ourselves
const storage = multer.memoryStorage();

const uploadThumbnail = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
});

module.exports = { uploadThumbnail, uploadVideo };