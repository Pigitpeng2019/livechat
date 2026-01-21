const db = require('../config/database');

class Gift {
  static async create(giftData) {
    const { name, icon, price, animation } = giftData;
    const sql = `
      INSERT INTO gifts (name, icon, price, animation)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [name, icon, price, animation]);
    return result.insertId;
  }

  static async findAll(activeOnly = true) {
    let sql = 'SELECT * FROM gifts';
    if (activeOnly) {
      sql += ' WHERE is_active = TRUE';
    }
    sql += ' ORDER BY sort_order ASC';
    const [rows] = await db.execute(sql);
    return rows;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM gifts WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async createRecord(recordData) {
    const { room_id, sender_id, receiver_id, gift_id, count, total_coins } = recordData;
    const sql = `
      INSERT INTO gift_records (room_id, sender_id, receiver_id, gift_id, count, total_coins)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [room_id, sender_id, receiver_id, gift_id, count, total_coins]);
    return result.insertId;
  }

  static async getRecordsByRoom(roomId, limit = 20) {
    const sql = `
      SELECT gr.*, g.name as gift_name, g.icon as gift_icon, 
             u.username as sender_name, u.avatar as sender_avatar
      FROM gift_records gr
      JOIN gifts g ON gr.gift_id = g.id
      JOIN users u ON gr.sender_id = u.id
      WHERE gr.room_id = ?
      ORDER BY gr.created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [roomId, parseInt(limit)]);
    return rows;
  }

  static async getRecordsByUser(userId, limit = 20) {
    const sql = `
      SELECT gr.*, g.name as gift_name, g.icon as gift_icon
      FROM gift_records gr
      JOIN gifts g ON gr.gift_id = g.id
      WHERE gr.sender_id = ?
      ORDER BY gr.created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [userId, parseInt(limit)]);
    return rows;
  }

  static async updateActive(id, isActive) {
    const sql = 'UPDATE gifts SET is_active = ? WHERE id = ?';
    await db.execute(sql, [isActive, id]);
  }
}

module.exports = Gift;
