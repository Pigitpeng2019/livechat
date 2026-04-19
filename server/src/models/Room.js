const db = require('../config/database');

class Room {
  static async create(roomData) {
    const { host_id, title, cover, category, is_private, password } = roomData;
    const sql = `
      INSERT INTO rooms (host_id, title, cover, category, is_private, password)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [host_id, title, cover, category, is_private, password]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM rooms WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findAll(options = {}) {
    const { page = 1, limit = 20, category, status } = options;
    const limitNum = parseInt(limit);
    const pageNum = parseInt(page);
    const finalLimit = isNaN(limitNum) ? 20 : limitNum;
    const finalPage = isNaN(pageNum) ? 1 : pageNum;
    const offset = Math.max(0, (finalPage - 1) * finalLimit);
    
    let sql = 'SELECT * FROM rooms';
    const params = [];
    const conditions = [];
    
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    
    if (category && category !== '') {
      conditions.push('category = ?');
      params.push(category);
    }
    
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ` ORDER BY viewer_count DESC LIMIT ${offset}, ${finalLimit}`;
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async findByHostId(hostId) {
    const sql = 'SELECT * FROM rooms WHERE host_id = ? AND status = "live"';
    const [rows] = await db.execute(sql, [hostId]);
    return rows[0];
  }

  static async updateStatus(id, status) {
    const sql = 'UPDATE rooms SET status = ? WHERE id = ?';
    await db.execute(sql, [status, id]);
  }

  static async startLive(id, streamUrl) {
    const sql = `
      UPDATE rooms 
      SET status = 'live', stream_url = ?, started_at = NOW()
      WHERE id = ?
    `;
    await db.execute(sql, [streamUrl, id]);
  }

  static async endLive(id) {
    const sql = `
      UPDATE rooms 
      SET status = 'offline', ended_at = NOW()
      WHERE id = ?
    `;
    await db.execute(sql, [id]);
  }

  static async updateReplayUrl(id, replayUrl) {
    const sql = 'UPDATE rooms SET replay_url = ? WHERE id = ?';
    await db.execute(sql, [replayUrl, id]);
  }

  static async incrementViewerCount(id) {
    const sql = 'UPDATE rooms SET viewer_count = viewer_count + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async decrementViewerCount(id) {
    const sql = 'UPDATE rooms SET viewer_count = GREATEST(0, viewer_count - 1) WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async incrementTotalViews(id) {
    const sql = 'UPDATE rooms SET total_views = total_views + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async addGiftIncome(id, amount) {
    const sql = 'UPDATE rooms SET gift_income = gift_income + ? WHERE id = ?';
    await db.execute(sql, [amount, id]);
  }

  static async getHotRooms(limit = 10) {
    const sql = `
      SELECT * FROM rooms 
      WHERE status = 'live' 
      ORDER BY viewer_count DESC 
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [parseInt(limit)]);
    return rows;
  }

  static async search(keyword, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;
    
    const sql = `
      SELECT * FROM rooms 
      WHERE title LIKE ? AND status = 'live'
      ORDER BY viewer_count DESC 
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(sql, [`%${keyword}%`, parseInt(limit), parseInt(offset)]);
    return rows;
  }
}

module.exports = Room;
