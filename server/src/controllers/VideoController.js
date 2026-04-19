const Room = require('../models/Room');
const logger = require('../utils/logger');

class VideoController {
  static async uploadVideo(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No video file uploaded' });
      }

      const { roomId } = req.params;
      const currentRoom = await Room.findById(roomId);

      if (!currentRoom) {
        return res.status(404).json({ error: 'Room not found' });
      }

      const videoUrl = `/uploads/videos/${req.file.filename}`;

      await Room.startLive(roomId, videoUrl);
      await Room.updateReplayUrl(roomId, videoUrl);

      const LiveReplay = require('../models/LiveReplay');

      await LiveReplay.create({
        room_id: roomId,
        host_id: currentRoom.host_id,
        title: currentRoom.title,
        cover: currentRoom.cover,
        video_url: videoUrl,
        duration: 0,
        status: 'ready'
      });

      res.json({
        code: 200,
        message: 'Video uploaded successfully',
        data: {
          roomId,
          videoUrl,
          streamUrl: videoUrl,
          replayUrl: videoUrl
        }
      });
    } catch (error) {
      logger.error('Upload video error:', error);
      res.status(500).json({ error: 'Failed to upload video' });
    }
  }

  static async getVideo(req, res) {
    try {
      const { roomId } = req.params;
      const room = await Room.findById(roomId);

      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (!room.stream_url) {
        return res.status(404).json({ error: 'No video found for this room' });
      }

      const videoPath = room.stream_url.replace('/uploads/videos/', '');

      res.sendFile(videoPath, { root: './uploads/videos' });
    } catch (error) {
      logger.error('Get video error:', error);
      res.status(500).json({ error: 'Failed to get video' });
    }
  }

  static async getVideoStream(req, res) {
    try {
      const { roomId } = req.params;
      const room = await Room.findById(roomId);

      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (!room.stream_url) {
        return res.status(404).json({ error: 'No video found for this room' });
      }

      const videoPath = room.stream_url.replace('/uploads/videos/', '');
      const fullPath = `./uploads/videos/${videoPath}`;

      const fs = require('fs');
      const stat = fs.statSync(fullPath);
      const fileSize = stat.size;
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(fullPath, { start, end });

        const head = {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'video/mp4',
        };

        res.writeHead(206, head);
        file.pipe(res);
      } else {
        const head = {
          'Content-Length': fileSize,
          'Content-Type': 'video/mp4',
        };

        res.writeHead(200, head);
        fs.createReadStream(fullPath).pipe(res);
      }
    } catch (error) {
      logger.error('Get video stream error:', error);
      res.status(500).json({ error: 'Failed to stream video' });
    }
  }

  static async deleteVideo(req, res) {
    try {
      const { roomId } = req.params;
      const room = await Room.findById(roomId);

      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.stream_url) {
        const fs = require('fs');
        const path = require('path');
        const videoPath = room.stream_url.replace('/uploads/videos/', '');
        const fullPath = path.join('./uploads/videos', videoPath);

        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }

        await Room.endLive(roomId);
      }

      res.json({
        code: 200,
        message: 'Video deleted successfully'
      });
    } catch (error) {
      logger.error('Delete video error:', error);
      res.status(500).json({ error: 'Failed to delete video' });
    }
  }
}

module.exports = VideoController;
