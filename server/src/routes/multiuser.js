const express = require('express');
const router = express.Router();
const MultiUserController = require('../controllers/MultiUserController');
const authMiddleware = require('../middleware/auth');

router.post('/rooms/:roomId/join', authMiddleware, MultiUserController.joinRoom);

router.delete('/rooms/:roomId/leave', authMiddleware, MultiUserController.leaveRoom);

router.get('/rooms/:roomId/participants', MultiUserController.getParticipants);

router.put('/rooms/:roomId/mute', authMiddleware, MultiUserController.toggleMute);

router.put('/rooms/:roomId/video', authMiddleware, MultiUserController.toggleVideo);

router.put('/rooms/:roomId/audio', authMiddleware, MultiUserController.toggleAudio);

router.delete('/rooms/:roomId/kick/:userId', authMiddleware, MultiUserController.kickUser);

module.exports = router;
