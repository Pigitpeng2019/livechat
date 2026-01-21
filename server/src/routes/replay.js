const express = require('express');
const router = express.Router();
const ReplayController = require('../controllers/ReplayController');
const authMiddleware = require('../middleware/auth');

router.post('/rooms/:roomId/replays', authMiddleware, ReplayController.createReplay);

router.get('/rooms/:roomId/replays', ReplayController.getReplays);

router.get('/replays/:id/watch', ReplayController.watchReplay);

router.post('/replays/:id/like', authMiddleware, ReplayController.likeReplay);

router.delete('/replays/:id', authMiddleware, ReplayController.deleteReplay);

module.exports = router;
