const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const userRoutes = require('./user');
const roomRoutes = require('./room');
const giftRoutes = require('./gift');
const videoRoutes = require('./video');
const replayRoutes = require('./replay');
const multiuserRoutes = require('./multiuser');
const shopRoutes = require('./shop');
const vipRoutes = require('./vip');
const leaderboardRoutes = require('./leaderboard');
const scheduleRoutes = require('./schedule');
const recommendationRoutes = require('./recommendation');
const analyticsRoutes = require('./analytics');
const aiRecommendationRoutes = require('./ai-recommendation');
const translationRoutes = require('./translation');
const contentModerationRoutes = require('./content-moderation');

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/room', roomRoutes);
router.use('/gift', giftRoutes);
router.use('/video', videoRoutes);
router.use('/replay', replayRoutes);
router.use('/multiuser', multiuserRoutes);
router.use('/shop', shopRoutes);
router.use('/vip', vipRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/schedule', scheduleRoutes);
router.use('/recommendation', recommendationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/ai-recommendation', aiRecommendationRoutes);
router.use('/translation', translationRoutes);
router.use('/content-moderation', contentModerationRoutes);

module.exports = router;
