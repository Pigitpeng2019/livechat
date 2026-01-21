const express = require('express');
const router = express.Router();
const RecommendationController = require('../controllers/RecommendationController');
const authMiddleware = require('../middleware/auth');

router.get('/', RecommendationController.getRecommendations);

router.get('/rooms/:roomId/similar', RecommendationController.getSimilarRooms);

router.get('/categories', RecommendationController.getCategories);

router.post('/rooms/:roomId/score', authMiddleware, RecommendationController.updateRoomScore);

module.exports = router;
