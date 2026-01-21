const MultiUserRoom = require('../models/MultiUserRoom');
const Room = require('../models/Room');
const logger = require('../utils/logger');

class MultiUserController {
  static async joinRoom(req, res) {
    try {
      const { roomId } = req.params;
      const { userId } = req.user;

      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      const existing = await MultiUserRoom.findByRoomAndUser(roomId, userId);
      if (existing) {
        return res.status(400).json({ error: 'Already in room' });
      }

      const participantId = await MultiUserRoom.addParticipant({
        room_id: roomId,
        user_id: userId,
        role: 'guest'
      });

      res.json({
        success: true,
        message: 'Joined room successfully',
        data: { participantId }
      });
    } catch (error) {
      logger.error('Join room error:', error);
      res.status(500).json({ error: 'Failed to join room' });
    }
  }

  static async leaveRoom(req, res) {
    try {
      const { roomId } = req.params;
      const { userId } = req.user;

      await MultiUserRoom.removeParticipant(roomId, userId);

      res.json({
        success: true,
        message: 'Left room successfully'
      });
    } catch (error) {
      logger.error('Leave room error:', error);
      res.status(500).json({ error: 'Failed to leave room' });
    }
  }

  static async getParticipants(req, res) {
    try {
      const { roomId } = req.params;

      const participants = await MultiUserRoom.getParticipants(roomId);

      res.json({
        success: true,
        data: participants
      });
    } catch (error) {
      logger.error('Get participants error:', error);
      res.status(500).json({ error: 'Failed to get participants' });
    }
  }

  static async toggleMute(req, res) {
    try {
      const { roomId } = req.params;
      const { userId } = req.user;
      const { isMuted } = req.body;

      await MultiUserRoom.updateMuteStatus(roomId, userId, isMuted);

      res.json({
        success: true,
        message: 'Mute status updated'
      });
    } catch (error) {
      logger.error('Toggle mute error:', error);
      res.status(500).json({ error: 'Failed to update mute status' });
    }
  }

  static async toggleVideo(req, res) {
    try {
      const { roomId } = req.params;
      const { userId } = req.user;
      const { isVideoOn } = req.body;

      await MultiUserRoom.updateVideoStatus(roomId, userId, isVideoOn);

      res.json({
        success: true,
        message: 'Video status updated'
      });
    } catch (error) {
      logger.error('Toggle video error:', error);
      res.status(500).json({ error: 'Failed to update video status' });
    }
  }

  static async toggleAudio(req, res) {
    try {
      const { roomId } = req.params;
      const { userId } = req.user;
      const { isAudioOn } = req.body;

      await MultiUserRoom.updateAudioStatus(roomId, userId, isAudioOn);

      res.json({
        success: true,
        message: 'Audio status updated'
      });
    } catch (error) {
      logger.error('Toggle audio error:', error);
      res.status(500).json({ error: 'Failed to update audio status' });
    }
  }

  static async kickUser(req, res) {
    try {
      const { roomId, userId } = req.params;
      const hostId = req.user.userId;

      const room = await Room.findById(roomId);
      if (!room || room.host_id !== hostId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await MultiUserRoom.removeParticipant(roomId, userId);

      res.json({
        success: true,
        message: 'User kicked successfully'
      });
    } catch (error) {
      logger.error('Kick user error:', error);
      res.status(500).json({ error: 'Failed to kick user' });
    }
  }
}

module.exports = MultiUserController;
