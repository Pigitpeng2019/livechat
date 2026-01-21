const db = require('../config/database');

class UserLevel {
  static async findAll() {
    const sql = 'SELECT * FROM user_levels ORDER BY level ASC';
    const [rows] = await db.execute(sql);
    return rows;
  }

  static async findByLevel(level) {
    const sql = 'SELECT * FROM user_levels WHERE level = ?';
    const [rows] = await db.execute(sql, [level]);
    return rows[0];
  }

  static async findByExp(exp) {
    const sql = 'SELECT * FROM user_levels WHERE exp_required <= ? ORDER BY level DESC LIMIT 1';
    const [rows] = await db.execute(sql, [exp]);
    return rows[0];
  }
}

module.exports = UserLevel;
