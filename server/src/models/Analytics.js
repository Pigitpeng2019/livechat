const db = require('../config/database');

class Analytics {
  static async record(data) {
    const { room_id, host_id, type, count = 1, amount = 0 } = data;
    const sql = `
      INSERT INTO analytics (room_id, host_id, type, count, amount)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [room_id, host_id, type, count, amount]);
    return result.insertId;
  }

  static async getRoomAnalytics(roomId, options = {}) {
    const { startDate, endDate, type } = options;
    
    let sql = `
      SELECT DATE(recorded_at) as date,
             type,
             SUM(count) as total_count,
             SUM(amount) as total_amount
      FROM analytics
      WHERE room_id = ?
    `;
    const params = [roomId];
    
    if (startDate) {
      sql += ' AND recorded_at >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      sql += ' AND recorded_at <= ?';
      params.push(endDate);
    }
    
    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }
    
    sql += ' GROUP BY DATE(recorded_at), type ORDER BY date DESC';
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async getHostAnalytics(hostId, options = {}) {
    const { startDate, endDate, type } = options;
    
    let sql = `
      SELECT DATE(recorded_at) as date,
             type,
             SUM(count) as total_count,
             SUM(amount) as total_amount
      FROM analytics
      WHERE host_id = ?
    `;
    const params = [hostId];
    
    if (startDate) {
      sql += ' AND recorded_at >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      sql += ' AND recorded_at <= ?';
      params.push(endDate);
    }
    
    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }
    
    sql += ' GROUP BY DATE(recorded_at), type ORDER BY date DESC';
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async getSummary(roomId, options = {}) {
    const { startDate, endDate } = options;
    
    let sql = `
      SELECT type,
             SUM(count) as total_count,
             SUM(amount) as total_amount,
             COUNT(DISTINCT DATE(recorded_at)) as active_days
      FROM analytics
      WHERE room_id = ?
    `;
    const params = [roomId];
    
    if (startDate) {
      sql += ' AND recorded_at >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      sql += ' AND recorded_at <= ?';
      params.push(endDate);
    }
    
    sql += ' GROUP BY type';
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async getDailyTrends(roomId, days = 7) {
    const sql = `
      SELECT DATE(recorded_at) as date,
             SUM(CASE WHEN type = 'viewer' THEN count ELSE 0 END) as viewers,
             SUM(CASE WHEN type = 'gift' THEN amount ELSE 0 END) as gifts,
             SUM(CASE WHEN type = 'comment' THEN count ELSE 0 END) as comments,
             SUM(CASE WHEN type = 'share' THEN count ELSE 0 END) as shares,
             SUM(CASE WHEN type = 'follow' THEN count ELSE 0 END) as follows
      FROM analytics
      WHERE room_id = ? 
        AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(recorded_at)
      ORDER BY date DESC
    `;
    
    const [rows] = await db.execute(sql, [roomId, days]);
    return rows;
  }

  static async getHourlyDistribution(roomId, date) {
    const sql = `
      SELECT HOUR(recorded_at) as hour,
             SUM(CASE WHEN type = 'viewer' THEN count ELSE 0 END) as viewers
      FROM analytics
      WHERE room_id = ? 
        AND DATE(recorded_at) = ?
      GROUP BY HOUR(recorded_at)
      ORDER BY hour ASC
    `;
    
    const [rows] = await db.execute(sql, [roomId, date]);
    return rows;
  }

  static async getTopRooms(options = {}) {
    const { limit = 10, type = 'viewer', period = 'daily' } = options;
    
    let timeCondition = '';
    switch (period) {
      case 'hourly':
        timeCondition = 'DATE(recorded_at) = DATE(NOW())';
        break;
      case 'daily':
        timeCondition = 'DATE(recorded_at) = DATE(NOW())';
        break;
      case 'weekly':
        timeCondition = 'YEARWEEK(recorded_at) = YEARWEEK(NOW())';
        break;
      case 'monthly':
        timeCondition = 'YEAR(recorded_at) = YEAR(NOW()) AND MONTH(recorded_at) = MONTH(NOW())';
        break;
    }
    
    const sql = `
      SELECT a.room_id, a.host_id,
             r.title,
             u.username as host_username,
             u.nickname as host_nickname,
             u.avatar as host_avatar,
             SUM(a.count) as total_count,
             SUM(a.amount) as total_amount
      FROM analytics a
      JOIN rooms r ON a.room_id = r.id
      JOIN users u ON a.host_id = u.id
      WHERE a.type = ? AND ${timeCondition}
      GROUP BY a.room_id, a.host_id, r.title, u.username, u.nickname, u.avatar
      ORDER BY total_count DESC
      LIMIT ?
    `;
    
    const [rows] = await db.execute(sql, [type, parseInt(limit)]);
    return rows;
  }

  static async getAudienceDemographics(roomId, options = {}) {
    const { startDate, endDate } = options;
    
    let sql = `
      SELECT 
        COUNT(DISTINCT CASE WHEN type = 'viewer' THEN host_id END) as total_viewers,
        COUNT(DISTINCT CASE WHEN type = 'gift' THEN host_id END) as total_gifters,
        COUNT(DISTINCT CASE WHEN type = 'comment' THEN host_id END) as total_commenters,
        COUNT(DISTINCT CASE WHEN type = 'follow' THEN host_id END) as total_followers
      FROM analytics
      WHERE room_id = ?
    `;
    const params = [roomId];
    
    if (startDate) {
      sql += ' AND recorded_at >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      sql += ' AND recorded_at <= ?';
      params.push(endDate);
    }
    
    const [rows] = await db.execute(sql, params);
    return rows[0];
  }

  static async clearOldRecords(days = 30) {
    const sql = 'DELETE FROM analytics WHERE recorded_at < DATE_SUB(NOW(), INTERVAL ? DAY)';
    await db.execute(sql, [days]);
  }
}

module.exports = Analytics;
