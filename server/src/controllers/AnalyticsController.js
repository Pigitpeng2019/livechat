const Analytics = require('../models/Analytics');
const logger = require('../utils/logger');

class AnalyticsController {
  static async recordEvent(req, res) {
    try {
      const userId = req.user.userId;
      const { roomId, type, count, amount } = req.body;

      await Analytics.record({
        room_id: roomId,
        host_id: userId,
        type,
        count,
        amount
      });

      res.json({
        success: true,
        message: 'Event recorded successfully'
      });
    } catch (error) {
      logger.error('Record event error:', error);
      res.status(500).json({ error: 'Failed to record event' });
    }
  }

  static async getRoomAnalytics(req, res) {
    try {
      const { roomId } = req.params;
      const { startDate, endDate, type } = req.query;

      const analytics = await Analytics.getRoomAnalytics(roomId, { startDate, endDate, type });

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Get room analytics error:', error);
      res.status(500).json({ error: 'Failed to get room analytics' });
    }
  }

  static async getHostAnalytics(req, res) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate, type } = req.query;

      const analytics = await Analytics.getHostAnalytics(userId, { startDate, endDate, type });

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Get host analytics error:', error);
      res.status(500).json({ error: 'Failed to get host analytics' });
    }
  }

  static async getSummary(req, res) {
    try {
      const { roomId } = req.params;
      const { startDate, endDate } = req.query;

      const summary = await Analytics.getSummary(roomId, { startDate, endDate });

      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      logger.error('Get summary error:', error);
      res.status(500).json({ error: 'Failed to get summary' });
    }
  }

  static async getDailyTrends(req, res) {
    try {
      const { roomId } = req.params;
      const { days = 7 } = req.query;

      const trends = await Analytics.getDailyTrends(roomId, parseInt(days));

      res.json({
        success: true,
        data: trends
      });
    } catch (error) {
      logger.error('Get daily trends error:', error);
      res.status(500).json({ error: 'Failed to get daily trends' });
    }
  }

  static async getHourlyDistribution(req, res) {
    try {
      const { roomId } = req.params;
      const { date } = req.query;

      const distribution = await Analytics.getHourlyDistribution(roomId, date);

      res.json({
        success: true,
        data: distribution
      });
    } catch (error) {
      logger.error('Get hourly distribution error:', error);
      res.status(500).json({ error: 'Failed to get hourly distribution' });
    }
  }

  static async getTopRooms(req, res) {
    try {
      const { limit = 10, type = 'viewer', period = 'daily' } = req.query;

      const topRooms = await Analytics.getTopRooms({ limit, type, period });

      res.json({
        success: true,
        data: topRooms
      });
    } catch (error) {
      logger.error('Get top rooms error:', error);
      res.status(500).json({ error: 'Failed to get top rooms' });
    }
  }

  static async getAudienceDemographics(req, res) {
    try {
      const { roomId } = req.params;
      const { startDate, endDate } = req.query;

      const demographics = await Analytics.getAudienceDemographics(roomId, { startDate, endDate });

      res.json({
        success: true,
        data: demographics
      });
    } catch (error) {
      logger.error('Get audience demographics error:', error);
      res.status(500).json({ error: 'Failed to get audience demographics' });
    }
  }
}

module.exports = AnalyticsController;
