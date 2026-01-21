const db = require('../config/database');

class VipSubscription {
  static async create(subscriptionData) {
    const { user_id, level, start_date, end_date } = subscriptionData;
    const sql = `
      INSERT INTO vip_subscriptions (user_id, level, start_date, end_date)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [user_id, level, start_date, end_date]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM vip_subscriptions WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByUserId(userId) {
    const sql = `
      SELECT * FROM vip_subscriptions 
      WHERE user_id = ? AND is_active = TRUE AND end_date > NOW()
      ORDER BY end_date DESC
      LIMIT 1
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows[0];
  }

  static async updateStatus(id, isActive) {
    const sql = 'UPDATE vip_subscriptions SET is_active = ? WHERE id = ?';
    await db.execute(sql, [isActive, id]);
  }

  static async deactivateByUserId(userId) {
    const sql = 'UPDATE vip_subscriptions SET is_active = FALSE WHERE user_id = ?';
    await db.execute(sql, [userId]);
  }

  static async getActiveSubscriptions() {
    const sql = `
      SELECT vs.*, u.username, u.nickname, u.avatar 
      FROM vip_subscriptions vs
      JOIN users u ON vs.user_id = u.id
      WHERE vs.is_active = TRUE AND vs.end_date > NOW()
      ORDER BY vs.end_date DESC
    `;
    const [rows] = await db.execute(sql);
    return rows;
  }
}

module.exports = VipSubscription;
