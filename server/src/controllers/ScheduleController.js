const Schedule = require('../models/Schedule');
const User = require('../models/User');
const logger = require('../utils/logger');

class ScheduleController {
  static async createSchedule(req, res) {
    try {
      const userId = req.user.userId;
      const { title, description, cover, scheduled_time, category } = req.body;

      const scheduleId = await Schedule.create({
        host_id: userId,
        title,
        description,
        cover,
        scheduled_time,
        category
      });

      res.json({
        success: true,
        message: 'Schedule created successfully',
        data: { scheduleId }
      });
    } catch (error) {
      logger.error('Create schedule error:', error);
      res.status(500).json({ error: 'Failed to create schedule' });
    }
  }

  static async getSchedules(req, res) {
    try {
      const { page = 1, limit = 20, category } = req.query;

      const schedules = await Schedule.findAll({ page, limit, category });

      res.json({
        success: true,
        data: schedules
      });
    } catch (error) {
      logger.error('Get schedules error:', error);
      res.status(500).json({ error: 'Failed to get schedules' });
    }
  }

  static async getMySchedules(req, res) {
    try {
      const userId = req.user.userId;

      const schedules = await Schedule.findByHostId(userId);

      res.json({
        success: true,
        data: schedules
      });
    } catch (error) {
      logger.error('Get my schedules error:', error);
      res.status(500).json({ error: 'Failed to get my schedules' });
    }
  }

  static async updateSchedule(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const { title, description, cover, scheduled_time, category } = req.body;

      const schedule = await Schedule.findById(id);
      if (!schedule) {
        return res.status(404).json({ error: 'Schedule not found' });
      }

      if (schedule.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await Schedule.update(id, {
        title,
        description,
        cover,
        scheduled_time,
        category
      });

      res.json({
        success: true,
        message: 'Schedule updated successfully'
      });
    } catch (error) {
      logger.error('Update schedule error:', error);
      res.status(500).json({ error: 'Failed to update schedule' });
    }
  }

  static async deleteSchedule(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const schedule = await Schedule.findById(id);
      if (!schedule) {
        return res.status(404).json({ error: 'Schedule not found' });
      }

      if (schedule.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await Schedule.delete(id);

      res.json({
        success: true,
        message: 'Schedule deleted successfully'
      });
    } catch (error) {
      logger.error('Delete schedule error:', error);
      res.status(500).json({ error: 'Failed to delete schedule' });
    }
  }

  static async setReminder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const schedule = await Schedule.findById(id);
      if (!schedule) {
        return res.status(404).json({ error: 'Schedule not found' });
      }

      const sql = `
        INSERT INTO schedule_reminders (schedule_id, user_id)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE schedule_id = ?
      `;
      const db = require('../config/database');
      await db.execute(sql, [id, userId, id]);

      res.json({
        success: true,
        message: 'Reminder set successfully'
      });
    } catch (error) {
      logger.error('Set reminder error:', error);
      res.status(500).json({ error: 'Failed to set reminder' });
    }
  }

  static async cancelReminder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const db = require('../config/database');
      const sql = 'DELETE FROM schedule_reminders WHERE schedule_id = ? AND user_id = ?';
      await db.execute(sql, [id, userId]);

      res.json({
        success: true,
        message: 'Reminder cancelled successfully'
      });
    } catch (error) {
      logger.error('Cancel reminder error:', error);
      res.status(500).json({ error: 'Failed to cancel reminder' });
    }
  }

  static async getMyReminders(req, res) {
    try {
      const userId = req.user.userId;

      const db = require('../config/database');
      const sql = `
        SELECT sr.*, s.title, s.scheduled_time, s.host_id
        FROM schedule_reminders sr
        JOIN schedules s ON sr.schedule_id = s.id
        WHERE sr.user_id = ? AND s.scheduled_time > NOW()
        ORDER BY s.scheduled_time ASC
      `;
      const [rows] = await db.execute(sql, [userId]);

      res.json({
        success: true,
        data: rows
      });
    } catch (error) {
      logger.error('Get my reminders error:', error);
      res.status(500).json({ error: 'Failed to get reminders' });
    }
  }
}

module.exports = ScheduleController;
