const express = require('express');
const router = express.Router();
const VideoController = require('../controllers/VideoController');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const fs = require('fs');

const uploadsDir = './uploads/videos';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|webm|ogg|mov|avi/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

router.post('/rooms/:roomId/upload', authMiddleware, upload.single('video'), VideoController.uploadVideo);

router.get('/rooms/:roomId/video', VideoController.getVideo);

router.get('/rooms/:roomId/stream', VideoController.getVideoStream);

router.delete('/rooms/:roomId/video', authMiddleware, VideoController.deleteVideo);

module.exports = router;
