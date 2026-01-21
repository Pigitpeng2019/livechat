const express = require('express');
const router = express.Router();
const AIRecommendationController = require('../controllers/AIRecommendationController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, AIRecommendationController.getAIRecommendations);

router.get('/behavior', authMiddleware, AIRecommendationController.getUserBehavior);

router.get('/interests', authMiddleware, AIRecommendationController.getUserInterests);

router.post('/feedback', authMiddleware, AIRecommendationController.submitFeedback);

router.post('/train', authMiddleware, AIRecommendationController.trainModel);

module.exports = router;
