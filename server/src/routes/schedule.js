const express = require('express');
const router = express.Router();
const ScheduleController = require('../controllers/ScheduleController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, ScheduleController.createSchedule);

router.get('/', ScheduleController.getSchedules);

router.get('/my', authMiddleware, ScheduleController.getMySchedules);

router.put('/:id', authMiddleware, ScheduleController.updateSchedule);

router.delete('/:id', authMiddleware, ScheduleController.deleteSchedule);

router.post('/:id/reminder', authMiddleware, ScheduleController.setReminder);

router.delete('/:id/reminder', authMiddleware, ScheduleController.cancelReminder);

router.get('/my/reminders', authMiddleware, ScheduleController.getMyReminders);

module.exports = router;
