const UserLevel = require('../models/UserLevel');
const VipSubscription = require('../models/VipSubscription');
const User = require('../models/User');
const logger = require('../utils/logger');

class VipController {
  static async getLevels(req, res) {
    try {
      const levels = await UserLevel.findAll();

      res.json({
        success: true,
        data: levels
      });
    } catch (error) {
      logger.error('Get levels error:', error);
      res.status(500).json({ error: 'Failed to get levels' });
    }
  }

  static async subscribe(req, res) {
    try {
      const userId = req.user.userId;
      const { level } = req.body;

      const levelData = await UserLevel.findByLevel(level);
      if (!levelData) {
        return res.status(404).json({ error: 'Level not found' });
      }

      const startDate = new Date();
      const endDate = new Date();
      
      switch (level) {
        case 'month':
          endDate.setMonth(endDate.getMonth() + 1);
          break;
        case 'quarter':
          endDate.setMonth(endDate.getMonth() + 3);
          break;
        case 'year':
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
      }

      const subscriptionId = await VipSubscription.create({
        user_id: userId,
        level,
        start_date: startDate,
        end_date: endDate
      });

      res.json({
        success: true,
        message: 'Subscription created successfully',
        data: { subscriptionId, endDate }
      });
    } catch (error) {
      logger.error('Subscribe error:', error);
      res.status(500).json({ error: 'Failed to create subscription' });
    }
  }

  static async getMySubscription(req, res) {
    try {
      const userId = req.user.userId;

      const subscription = await VipSubscription.findByUserId(userId);

      if (!subscription) {
        return res.json({
          success: true,
          data: null
        });
      }

      const levelData = await UserLevel.findByLevel(subscription.level);

      res.json({
        success: true,
        data: {
          ...subscription,
          level: levelData
        }
      });
    } catch (error) {
      logger.error('Get my subscription error:', error);
      res.status(500).json({ error: 'Failed to get subscription' });
    }
  }

  static async cancelSubscription(req, res) {
    try {
      const userId = req.user.userId;

      await VipSubscription.deactivateByUserId(userId);

      res.json({
        success: true,
        message: 'Subscription cancelled successfully'
      });
    } catch (error) {
      logger.error('Cancel subscription error:', error);
      res.status(500).json({ error: 'Failed to cancel subscription' });
    }
  }

  static async getVipUsers(req, res) {
    try {
      const subscriptions = await VipSubscription.getActiveSubscriptions();

      res.json({
        success: true,
        data: subscriptions
      });
    } catch (error) {
      logger.error('Get VIP users error:', error);
      res.status(500).json({ error: 'Failed to get VIP users' });
    }
  }
}

module.exports = VipController;
