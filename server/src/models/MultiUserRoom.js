const db = require('../config/database');

class MultiUserRoom {
  static async addParticipant(roomData) {
    const { room_id, user_id, role = 'guest' } = roomData;
    const sql = `
      INSERT INTO multi_user_rooms (room_id, user_id, role)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE role = ?
    `;
    const [result] = await db.execute(sql, [room_id, user_id, role, role]);
    return result.insertId;
  }

  static async removeParticipant(roomId, userId) {
    const sql = 'DELETE FROM multi_user_rooms WHERE room_id = ? AND user_id = ?';
    await db.execute(sql, [roomId, userId]);
  }

  static async getParticipants(roomId) {
    const sql = `
      SELECT mur.*, u.username, u.nickname, u.avatar 
      FROM multi_user_rooms mur
      JOIN users u ON mur.user_id = u.id
      WHERE mur.room_id = ?
      ORDER BY mur.joined_at ASC
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows;
  }

  static async updateMuteStatus(roomId, userId, isMuted) {
    const sql = 'UPDATE multi_user_rooms SET is_muted = ? WHERE room_id = ? AND user_id = ?';
    await db.execute(sql, [isMuted, roomId, userId]);
  }

  static async updateVideoStatus(roomId, userId, isVideoOn) {
    const sql = 'UPDATE multi_user_rooms SET is_video_on = ? WHERE room_id = ? AND user_id = ?';
    await db.execute(sql, [isVideoOn, roomId, userId]);
  }

  static async updateAudioStatus(roomId, userId, isAudioOn) {
    const sql = 'UPDATE multi_user_rooms SET is_audio_on = ? WHERE room_id = ? AND user_id = ?';
    await db.execute(sql, [isAudioOn, roomId, userId]);
  }

  static async findByRoomAndUser(roomId, userId) {
    const sql = 'SELECT * FROM multi_user_rooms WHERE room_id = ? AND user_id = ?';
    const [rows] = await db.execute(sql, [roomId, userId]);
    return rows[0];
  }

  static async getHost(roomId) {
    const sql = `
      SELECT mur.*, u.username, u.nickname, u.avatar 
      FROM multi_user_rooms mur
      JOIN users u ON mur.user_id = u.id
      WHERE mur.room_id = ? AND mur.role = 'host'
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows[0];
  }

  static async getGuests(roomId) {
    const sql = `
      SELECT mur.*, u.username, u.nickname, u.avatar 
      FROM multi_user_rooms mur
      JOIN users u ON mur.user_id = u.id
      WHERE mur.room_id = ? AND mur.role = 'guest'
      ORDER BY mur.joined_at ASC
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows;
  }

  static async clearRoom(roomId) {
    const sql = 'DELETE FROM multi_user_rooms WHERE room_id = ?';
    await db.execute(sql, [roomId]);
  }
}

module.exports = MultiUserRoom;
