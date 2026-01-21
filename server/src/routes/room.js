const express = require('express');
const router = express.Router();
const RoomController = require('../controllers/RoomController');
const authMiddleware = require('../middleware/auth');

router.post('/create', authMiddleware, RoomController.create);
router.get('/list', RoomController.getRoomList);
router.get('/hot', RoomController.getHotRooms);
router.get('/search', RoomController.searchRooms);
router.get('/:id', RoomController.getRoomById);
router.post('/:id/start', authMiddleware, RoomController.startLive);
router.post('/:id/end', authMiddleware, RoomController.endLive);

module.exports = router;
