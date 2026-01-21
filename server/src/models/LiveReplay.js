const db = require('../config/database');

class LiveReplay {
  static async create(replayData) {
    const { room_id, host_id, title, cover, video_url, duration } = replayData;
    const sql = `
      INSERT INTO live_replays (room_id, host_id, title, cover, video_url, duration, status)
      VALUES (?, ?, ?, ?, ?, ?, 'processing')
    `;
    const [result] = await db.execute(sql, [room_id, host_id, title, cover, video_url, duration]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM live_replays WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByRoomId(roomId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;
    
    const sql = `
      SELECT * FROM live_replays 
      WHERE room_id = ? AND status = 'ready'
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(sql, [roomId, parseInt(limit), parseInt(offset)]);
    return rows;
  }

  static async updateStatus(id, status) {
    const sql = 'UPDATE live_replays SET status = ? WHERE id = ?';
    await db.execute(sql, [status, id]);
  }

  static async incrementViewerCount(id) {
    const sql = 'UPDATE live_replays SET viewer_count = viewer_count + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async incrementLikeCount(id) {
    const sql = 'UPDATE live_replays SET like_count = like_count + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async delete(id) {
    const sql = 'UPDATE live_replays SET status = ? WHERE id = ?';
    await db.execute(sql, ['deleted', id]);
  }
}

module.exports = LiveReplay;
