const express = require('express');
const router = express.Router();
const LeaderboardController = require('../controllers/LeaderboardController');
const authMiddleware = require('../middleware/auth');

router.get('/', LeaderboardController.getLeaderboard);

router.get('/my/rank', authMiddleware, LeaderboardController.getMyRank);

router.post('/score', authMiddleware, LeaderboardController.updateScore);

router.get('/top/gifters', LeaderboardController.getTopGifters);

router.get('/top/viewers', LeaderboardController.getTopViewers);

router.get('/top/earners', LeaderboardController.getTopEarners);

module.exports = router;
