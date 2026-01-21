const Leaderboard = require('../models/Leaderboard');
const logger = require('../utils/logger');

class LeaderboardController {
  static async getLeaderboard(req, res) {
    try {
      const { type = 'gift', period = 'daily', limit = 10 } = req.query;

      const leaderboard = await Leaderboard.findByTypeAndPeriod(type, period);

      const topUsers = leaderboard.slice(0, parseInt(limit));

      res.json({
        success: true,
        data: topUsers
      });
    } catch (error) {
      logger.error('Get leaderboard error:', error);
      res.status(500).json({ error: 'Failed to get leaderboard' });
    }
  }

  static async getMyRank(req, res) {
    try {
      const userId = req.user.userId;
      const { type = 'gift', period = 'daily' } = req.query;

      const leaderboard = await Leaderboard.findByTypeAndPeriod(type, period);
      const myRank = leaderboard.find(record => record.user_id === userId);

      if (!myRank) {
        return res.json({
          success: true,
          data: null
        });
      }

      res.json({
        success: true,
        data: myRank
      });
    } catch (error) {
      logger.error('Get my rank error:', error);
      res.status(500).json({ error: 'Failed to get my rank' });
    }
  }

  static async updateScore(req, res) {
    try {
      const userId = req.user.userId;
      const { type, score } = req.body;

      let record = await Leaderboard.findByTypeAndPeriod(type, 'daily');
      record = record.find(r => r.user_id === userId);

      if (record) {
        await Leaderboard.incrementScore(record.id, score);
      } else {
        await Leaderboard.create({
          user_id: userId,
          type,
          score,
          period: 'daily'
        });
      }

      await Leaderboard.updateRank();

      res.json({
        success: true,
        message: 'Score updated successfully'
      });
    } catch (error) {
      logger.error('Update score error:', error);
      res.status(500).json({ error: 'Failed to update score' });
    }
  }

  static async getTopGifters(req, res) {
    try {
      const { limit = 10 } = req.query;

      const topGifters = await Leaderboard.getTopUsers('gift', 'daily', parseInt(limit));

      res.json({
        success: true,
        data: topGifters
      });
    } catch (error) {
      logger.error('Get top gifters error:', error);
      res.status(500).json({ error: 'Failed to get top gifters' });
    }
  }

  static async getTopViewers(req, res) {
    try {
      const { limit = 10 } = req.query;

      const topViewers = await Leaderboard.getTopUsers('viewer', 'daily', parseInt(limit));

      res.json({
        success: true,
        data: topViewers
      });
    } catch (error) {
      logger.error('Get top viewers error:', error);
      res.status(500).json({ error: 'Failed to get top viewers' });
    }
  }

  static async getTopEarners(req, res) {
    try {
      const { limit = 10 } = req.query;

      const topEarners = await Leaderboard.getTopUsers('income', 'daily', parseInt(limit));

      res.json({
        success: true,
        data: topEarners
      });
    } catch (error) {
      logger.error('Get top earners error:', error);
      res.status(500).json({ error: 'Failed to get top earners' });
    }
  }
}

module.exports = LeaderboardController;
