const db = require('../config/database');

class ContentModeration {
  static async createModerationRecord(data) {
    const { content_type, content_id, user_id, room_id, content, status, reason, confidence } = data;
    const sql = `
      INSERT INTO content_moderation (content_type, content_id, user_id, room_id, content, status, reason, confidence)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [content_type, content_id, user_id, room_id, content, status, reason, confidence]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM content_moderation WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByContentId(contentType, contentId) {
    const sql = 'SELECT * FROM content_moderation WHERE content_type = ? AND content_id = ? ORDER BY created_at DESC LIMIT 1';
    const [rows] = await db.execute(sql, [contentType, contentId]);
    return rows[0];
  }

  static async findByUserId(userId, options = {}) {
    const { page = 1, limit = 20, status } = options;
    const offset = (page - 1) * limit;
    
    let sql = 'SELECT * FROM content_moderation WHERE user_id = ?';
    const params = [userId];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    
    sql += ' ORDER BY created_at DESC LIMIT ?, ?';
    params.push(offset, limit);
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async findByRoomId(roomId, options = {}) {
    const { page = 1, limit = 20, status } = options;
    const offset = (page - 1) * limit;
    
    let sql = 'SELECT * FROM content_moderation WHERE room_id = ?';
    const params = [roomId];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    
    sql += ' ORDER BY created_at DESC LIMIT ?, ?';
    params.push(offset, limit);
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async updateStatus(id, status, reason = null) {
    const sql = 'UPDATE content_moderation SET status = ?, reason = ?, reviewed_at = NOW() WHERE id = ?';
    await db.execute(sql, [status, reason, id]);
  }

  static async getPendingModerations(options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;
    
    const sql = `
      SELECT cm.*, u.username, u.nickname, u.avatar
      FROM content_moderation cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.status = 'pending'
      ORDER BY cm.created_at DESC
      LIMIT ?, ?
    `;
    const [rows] = await db.execute(sql, [offset, limit]);
    return rows;
  }

  static async getModerationStats(options = {}) {
    const { startDate, endDate } = options;
    
    let sql = `
      SELECT 
        status,
        COUNT(*) as count
      FROM content_moderation
    `;
    const params = [];
    
    if (startDate) {
      sql += ' WHERE created_at >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      sql += ' AND created_at <= ?';
      params.push(endDate);
    }
    
    sql += ' GROUP BY status';
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async getTopViolators(limit = 10) {
    const sql = `
      SELECT 
        user_id,
        u.username,
        u.nickname,
        u.avatar,
        COUNT(*) as violation_count
      FROM content_moderation cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.status = 'rejected'
      GROUP BY user_id, u.username, u.nickname, u.avatar
      ORDER BY violation_count DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [limit]);
    return rows;
  }

  static async clearOldRecords(days = 30) {
    const sql = 'DELETE FROM content_moderation WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)';
    await db.execute(sql, [days]);
  }
}

module.exports = ContentModeration;
