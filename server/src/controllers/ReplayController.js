const LiveReplay = require('../models/LiveReplay');
const Room = require('../models/Room');
const logger = require('../utils/logger');

class ReplayController {
  static async createReplay(req, res) {
    try {
      const { roomId, title, cover, videoUrl, duration } = req.body;
      const userId = req.user.userId;

      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      const replayId = await LiveReplay.create({
        room_id: roomId,
        host_id: userId,
        title: title || room.title,
        cover: cover || room.cover,
        video_url: videoUrl,
        duration: duration
      });

      res.json({
        code: 200,
        message: 'Replay created successfully',
        data: { replayId }
      });
    } catch (error) {
      logger.error('Create replay error:', error);
      res.status(500).json({ error: 'Failed to create replay' });
    }
  }

  static async getReplays(req, res) {
    try {
      const { roomId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const replays = await LiveReplay.findByRoomId(roomId, { page, limit });

      res.json({
        code: 200,
        message: 'Replays retrieved successfully',
        data: replays
      });
    } catch (error) {
      logger.error('Get replays error:', error);
      res.status(500).json({ error: 'Failed to get replays' });
    }
  }

  static async watchReplay(req, res) {
    try {
      const { id } = req.params;
      const replay = await LiveReplay.findById(id);

      if (!replay) {
        return res.status(404).json({ error: 'Replay not found' });
      }

      if (replay.status !== 'ready') {
        return res.status(400).json({ error: 'Replay is not ready' });
      }

      await LiveReplay.incrementViewerCount(id);

      res.json({
        success: true,
        data: replay
      });
    } catch (error) {
      logger.error('Watch replay error:', error);
      res.status(500).json({ error: 'Failed to watch replay' });
    }
  }

  static async likeReplay(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const replay = await LiveReplay.findById(id);
      if (!replay) {
        return res.status(404).json({ error: 'Replay not found' });
      }

      await LiveReplay.incrementLikeCount(id);

      res.json({
        code: 200,
        message: 'Liked successfully'
      });
    } catch (error) {
      logger.error('Like replay error:', error);
      res.status(500).json({ error: 'Failed to like replay' });
    }
  }

  static async deleteReplay(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const replay = await LiveReplay.findById(id);
      if (!replay) {
        return res.status(404).json({ error: 'Replay not found' });
      }

      if (replay.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await LiveReplay.delete(id);

      res.json({
        code: 200,
        message: 'Replay deleted successfully'
      });
    } catch (error) {
      logger.error('Delete replay error:', error);
      res.status(500).json({ error: 'Failed to delete replay' });
    }
  }
}

module.exports = ReplayController;
