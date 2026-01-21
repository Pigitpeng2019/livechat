const db = require('../config/database');

class Schedule {
  static async create(scheduleData) {
    const { host_id, title, description, cover, scheduled_time, category } = scheduleData;
    const sql = `
      INSERT INTO schedules (host_id, title, description, cover, scheduled_time, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [host_id, title, description, cover, scheduled_time, category]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM schedules WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByHostId(hostId) {
    const sql = `
      SELECT * FROM schedules 
      WHERE host_id = ? AND scheduled_time > NOW()
      ORDER BY scheduled_time ASC
    `;
    const [rows] = await db.execute(sql, [hostId]);
    return rows;
  }

  static async findAll(options = {}) {
    const { page = 1, limit = 20, category } = options;
    const offset = (page - 1) * limit;
    
    let sql = 'SELECT * FROM schedules WHERE scheduled_time > NOW()';
    const params = [];
    
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    
    sql += ` ORDER BY scheduled_time ASC LIMIT ${offset}, ${limit}`;
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async update(id, scheduleData) {
    const { title, description, cover, scheduled_time, category } = scheduleData;
    const sql = `
      UPDATE schedules 
      SET title = ?, description = ?, cover = ?, scheduled_time = ?, category = ?
      WHERE id = ?
    `;
    await db.execute(sql, [title, description, cover, scheduled_time, category, id]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM schedules WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async updateReminderStatus(id, isReminded) {
    const sql = 'UPDATE schedules SET is_reminded = ? WHERE id = ?';
    await db.execute(sql, [isReminded, id]);
  }
}

module.exports = Schedule;
