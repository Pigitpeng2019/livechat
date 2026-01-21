const express = require('express');
const router = express.Router();
const VipController = require('../controllers/VipController');
const authMiddleware = require('../middleware/auth');

router.get('/levels', VipController.getLevels);

router.post('/subscribe', authMiddleware, VipController.subscribe);

router.get('/my/subscription', authMiddleware, VipController.getMySubscription);

router.delete('/subscription', authMiddleware, VipController.cancelSubscription);

router.get('/users', VipController.getVipUsers);

module.exports = router;
