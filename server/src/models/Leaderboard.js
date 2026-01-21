const db = require('../config/database');

class Leaderboard {
  static async create(leaderboardData) {
    const { user_id, type, score, period } = leaderboardData;
    const sql = `
      INSERT INTO leaderboards (user_id, type, score, period)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [user_id, type, score, period]);
    return result.insertId;
  }

  static async findByTypeAndPeriod(type, period = 'daily') {
    const sql = `
      SELECT l.*, u.username, u.nickname, u.avatar 
      FROM leaderboards l
      JOIN users u ON l.user_id = u.id
      WHERE l.type = ? AND l.period = ?
      ORDER BY l.score DESC
      LIMIT 100
    `;
    const [rows] = await db.execute(sql, [type, period]);
    return rows;
  }

  static async updateScore(id, score) {
    const sql = 'UPDATE leaderboards SET score = ? WHERE id = ?';
    await db.execute(sql, [score, id]);
  }

  static async incrementScore(id, delta) {
    const sql = 'UPDATE leaderboards SET score = score + ? WHERE id = ?';
    await db.execute(sql, [delta, id]);
  }

  static async updateRank() {
    const sql = `
      UPDATE leaderboards l
      JOIN (
        SELECT user_id, type, period, score, 
               ROW_NUMBER() OVER (PARTITION BY type, period ORDER BY score DESC) as rn
      ) ranked
      ON l.user_id = ranked.user_id 
         AND l.type = ranked.type 
         AND l.period = ranked.period
      SET l.rank = ranked.rn
    `;
    await db.execute(sql);
  }

  static async clearOldRecords(period = 'daily') {
    let dateCondition = '';
    switch (period) {
      case 'daily':
        dateCondition = 'DATE(created_at) < DATE(NOW())';
        break;
      case 'weekly':
        dateCondition = 'YEARWEEK(created_at) < YEARWEEK(NOW())';
        break;
      case 'monthly':
        dateCondition = 'YEAR(created_at) < YEAR(NOW()) AND MONTH(created_at) < MONTH(NOW())';
        break;
    }

    const sql = `DELETE FROM leaderboards WHERE ${dateCondition}`;
    await db.execute(sql);
  }

  static async getTopUsers(type, period = 'daily', limit = 10) {
    const records = await this.findByTypeAndPeriod(type, period);
    return records.slice(0, limit);
  }
}

module.exports = Leaderboard;
