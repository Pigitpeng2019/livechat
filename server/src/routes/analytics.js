const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/AnalyticsController');
const authMiddleware = require('../middleware/auth');

router.post('/record', authMiddleware, AnalyticsController.recordEvent);

router.get('/rooms/:roomId', AnalyticsController.getRoomAnalytics);

router.get('/hosts', authMiddleware, AnalyticsController.getHostAnalytics);

router.get('/rooms/:roomId/summary', AnalyticsController.getSummary);

router.get('/rooms/:roomId/trends', AnalyticsController.getDailyTrends);

router.get('/rooms/:roomId/hourly', AnalyticsController.getHourlyDistribution);

router.get('/top/rooms', AnalyticsController.getTopRooms);

router.get('/rooms/:roomId/demographics', AnalyticsController.getAudienceDemographics);

module.exports = router;
