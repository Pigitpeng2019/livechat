const AIRecommendation = require('../models/AIRecommendation');
const logger = require('../utils/logger');

class AIRecommendationController {
  static async getAIRecommendations(req, res) {
    try {
      const userId = req.user?.userId || 0;
      const { limit = 20, type = 'hybrid' } = req.query;

      let recommendations;

      switch (type) {
        case 'collaborative':
          recommendations = await AIRecommendation.getCollaborativeRecommendations(userId, parseInt(limit));
          break;
        case 'content':
          recommendations = await AIRecommendation.getContentBasedRecommendations(userId, parseInt(limit));
          break;
        case 'social':
          recommendations = await AIRecommendation.getSocialRecommendations(userId, parseInt(limit));
          break;
        case 'hybrid':
        default:
          recommendations = await AIRecommendation.getHybridRecommendations(userId, { 
            limit: parseInt(limit),
            weights: {
              collaborative: 0.4,
              content: 0.3,
              popular: 0.2,
              social: 0.1
            }
          });
          break;
      }

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Get AI recommendations error:', error);
      res.status(500).json({ error: 'Failed to get AI recommendations' });
    }
  }

  static async getUserBehavior(req, res) {
    try {
      const userId = req.user.userId;

      const behavior = await AIRecommendation.getUserBehavior(userId);

      res.json({
        success: true,
        data: behavior
      });
    } catch (error) {
      logger.error('Get user behavior error:', error);
      res.status(500).json({ error: 'Failed to get user behavior' });
    }
  }

  static async getUserInterests(req, res) {
    try {
      const userId = req.user.userId;

      const interests = await AIRecommendation.getUserInterests(userId);

      res.json({
        success: true,
        data: interests
      });
    } catch (error) {
      logger.error('Get user interests error:', error);
      res.status(500).json({ error: 'Failed to get user interests' });
    }
  }

  static async submitFeedback(req, res) {
    try {
      const userId = req.user.userId;
      const { roomId, rating, clicked, watched } = req.body;

      await AIRecommendation.updateUserFeedback(userId, roomId, {
        rating,
        clicked,
        watched
      });

      res.json({
        success: true,
        message: 'Feedback submitted successfully'
      });
    } catch (error) {
      logger.error('Submit feedback error:', error);
      res.status(500).json({ error: 'Failed to submit feedback' });
    }
  }

  static async trainModel(req, res) {
    try {
      const trainingData = await AIRecommendation.trainModel();

      res.json({
        success: true,
        message: 'Model trained successfully',
        data: {
          trainingSamples: trainingData.length,
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('Train model error:', error);
      res.status(500).json({ error: 'Failed to train model' });
    }
  }
}

module.exports = AIRecommendationController;
