const ContentModeration = require('../models/ContentModeration');
const logger = require('../utils/logger');

class ContentModerationController {
  static async createModerationRecord(req, res) {
    try {
      const userId = req.user.userId;
      const { content_type, content_id, room_id, content } = req.body;

      const recordId = await ContentModeration.createModerationRecord({
        content_type,
        content_id,
        user_id: userId,
        room_id,
        content,
        status: 'pending',
        confidence: 0
      });

      res.json({
        success: true,
        message: 'Moderation record created successfully',
        data: { recordId }
      });
    } catch (error) {
      logger.error('Create moderation record error:', error);
      res.status(500).json({ error: 'Failed to create moderation record' });
    }
  }

  static async getModerationById(req, res) {
    try {
      const { id } = req.params;

      const record = await ContentModeration.findById(id);

      if (!record) {
        return res.status(404).json({ error: 'Moderation record not found' });
      }

      res.json({
        success: true,
        data: record
      });
    } catch (error) {
      logger.error('Get moderation record error:', error);
      res.status(500).json({ error: 'Failed to get moderation record' });
    }
  }

  static async getModerationsByUserId(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20, status } = req.query;

      const records = await ContentModeration.findByUserId(userId, { page, limit, status });

      res.json({
        success: true,
        data: records
      });
    } catch (error) {
      logger.error('Get moderations by user error:', error);
      res.status(500).json({ error: 'Failed to get moderations' });
    }
  }

  static async getModerationsByRoomId(req, res) {
    try {
      const { roomId } = req.params;
      const { page = 1, limit = 20, status } = req.query;

      const records = await ContentModeration.findByRoomId(roomId, { page, limit, status });

      res.json({
        success: true,
        data: records
      });
    } catch (error) {
      logger.error('Get moderations by room error:', error);
      res.status(500).json({ error: 'Failed to get moderations' });
    }
  }

  static async updateModerationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;

      await ContentModeration.updateStatus(id, status, reason);

      res.json({
        success: true,
        message: 'Moderation status updated successfully'
      });
    } catch (error) {
      logger.error('Update moderation status error:', error);
      res.status(500).json({ error: 'Failed to update moderation status' });
    }
  }

  static async getPendingModerations(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const records = await ContentModeration.getPendingModerations({ page, limit });

      res.json({
        success: true,
        data: records
      });
    } catch (error) {
      logger.error('Get pending moderations error:', error);
      res.status(500).json({ error: 'Failed to get pending moderations' });
    }
  }

  static async getModerationStats(req, res) {
    try {
      const { startDate, endDate } = req.query;

      const stats = await ContentModeration.getModerationStats({ startDate, endDate });

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Get moderation stats error:', error);
      res.status(500).json({ error: 'Failed to get moderation stats' });
    }
  }

  static async getTopViolators(req, res) {
    try {
      const { limit = 10 } = req.query;

      const violators = await ContentModeration.getTopViolators(parseInt(limit));

      res.json({
        success: true,
        data: violators
      });
    } catch (error) {
      logger.error('Get top violators error:', error);
      res.status(500).json({ error: 'Failed to get top violators' });
    }
  }

  static async autoModerate(req, res) {
    try {
      const { content_type, content_id, room_id, content } = req.body;

      const moderationResult = await this.performAIModeration(content);

      const recordId = await ContentModeration.createModerationRecord({
        content_type,
        content_id,
        user_id: req.user?.userId || 0,
        room_id,
        content,
        status: moderationResult.status,
        reason: moderationResult.reason,
        confidence: moderationResult.confidence
      });

      res.json({
        success: true,
        message: 'Auto moderation completed',
        data: {
          recordId,
          ...moderationResult
        }
      });
    } catch (error) {
      logger.error('Auto moderate error:', error);
      res.status(500).json({ error: 'Failed to perform auto moderation' });
    }
  }

  static async performAIModeration(content) {
    const sensitiveWords = ['垃圾', '诈骗', '赌博', '色情', '暴力', '恐怖', '毒品'];
    const spamPatterns = [
      /(.)\1{4,}/,
      /([a-zA-Z])\1{5,}/,
      /(http|https):\/\/[^\s]+/gi
    ];

    let status = 'approved';
    let reason = null;
    let confidence = 0.95;

    for (const word of sensitiveWords) {
      if (content.includes(word)) {
        status = 'rejected';
        reason = `包含敏感词: ${word}`;
        confidence = 0.99;
        break;
      }
    }

    if (status === 'approved') {
      for (const pattern of spamPatterns) {
        if (pattern.test(content)) {
          status = 'rejected';
          reason = '检测到垃圾信息';
          confidence = 0.85;
          break;
        }
      }
    }

    if (status === 'approved') {
      const textLength = content.length;
      if (textLength > 500) {
        status = 'review';
        reason = '内容过长，需要人工审核';
        confidence = 0.7;
      } else if (textLength < 2) {
        status = 'review';
        reason = '内容过短，需要人工审核';
        confidence = 0.6;
      }
    }

    return {
      status,
      reason,
      confidence
    };
  }
}

module.exports = ContentModerationController;
