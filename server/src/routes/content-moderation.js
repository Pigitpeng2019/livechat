const express = require('express');
const router = express.Router();
const ContentModerationController = require('../controllers/ContentModerationController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, ContentModerationController.createModerationRecord);

router.get('/:id', ContentModerationController.getModerationById);

router.get('/user', authMiddleware, ContentModerationController.getModerationsByUserId);

router.get('/room/:roomId', ContentModerationController.getModerationsByRoomId);

router.put('/:id/status', authMiddleware, ContentModerationController.updateModerationStatus);

router.get('/pending', ContentModerationController.getPendingModerations);

router.get('/stats', ContentModerationController.getModerationStats);

router.get('/top-violators', ContentModerationController.getTopViolators);

router.post('/auto', ContentModerationController.autoModerate);

module.exports = router;
