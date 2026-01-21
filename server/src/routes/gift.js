const express = require('express');
const router = express.Router();
const GiftController = require('../controllers/GiftController');
const authMiddleware = require('../middleware/auth');

router.get('/list', GiftController.getGiftList);
router.post('/send', authMiddleware, GiftController.sendGift);
router.get('/records/:room_id', GiftController.getGiftRecords);

module.exports = router;
