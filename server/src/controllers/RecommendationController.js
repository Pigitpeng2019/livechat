const Recommendation = require('../models/Recommendation');
const logger = require('../utils/logger');

class RecommendationController {
  static async getRecommendations(req, res) {
    try {
      const userId = req.user?.userId || 0;
      const { type = 'all', limit = 20, category } = req.query;

      let recommendations;
      
      switch (type) {
        case 'personalized':
          recommendations = await Recommendation.getPersonalizedRecommendations(userId, { limit });
          break;
        case 'following':
          recommendations = await Recommendation.getRecommendedRooms(userId, { type: 'following', limit });
          break;
        case 'popular':
          recommendations = await Recommendation.getRecommendedRooms(userId, { type: 'popular', limit });
          break;
        case 'new':
          recommendations = await Recommendation.getRecommendedRooms(userId, { type: 'new', limit });
          break;
        case 'category':
          recommendations = await Recommendation.getRecommendedRooms(userId, { type: 'category', limit, category });
          break;
        case 'trending':
          recommendations = await Recommendation.getTrendingRooms({ limit });
          break;
        default:
          recommendations = await Recommendation.getRecommendedRooms(userId, { type: 'all', limit });
      }

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Get recommendations error:', error);
      res.status(500).json({ error: 'Failed to get recommendations' });
    }
  }

  static async getSimilarRooms(req, res) {
    try {
      const { roomId } = req.params;
      const { limit = 10 } = req.query;

      const similarRooms = await Recommendation.getSimilarRooms(roomId, { limit });

      res.json({
        success: true,
        data: similarRooms
      });
    } catch (error) {
      logger.error('Get similar rooms error:', error);
      res.status(500).json({ error: 'Failed to get similar rooms' });
    }
  }

  static async getCategories(req, res) {
    try {
      const categories = await Recommendation.getCategories();

      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      logger.error('Get categories error:', error);
      res.status(500).json({ error: 'Failed to get categories' });
    }
  }

  static async updateRoomScore(req, res) {
    try {
      const { roomId } = req.params;
      const { score } = req.body;

      await Recommendation.updateRoomScore(roomId, score);

      res.json({
        success: true,
        message: 'Room score updated successfully'
      });
    } catch (error) {
      logger.error('Update room score error:', error);
      res.status(500).json({ error: 'Failed to update room score' });
    }
  }
}

module.exports = RecommendationController;
