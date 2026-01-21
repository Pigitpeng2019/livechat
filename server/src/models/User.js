const db = require('../config/database');

class User {
  static async create(userData) {
    const { username, password, phone, email, avatar, nickname, bio } = userData;
    const sql = `
      INSERT INTO users (username, password, phone, email, avatar, nickname, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [username, password, phone, email, avatar, nickname, bio]);
    return result.insertId;
  }

  static async findByUsername(username) {
    const sql = 'SELECT * FROM users WHERE username = ?';
    const [rows] = await db.execute(sql, [username]);
    return rows[0];
  }

  static async findByPhone(phone) {
    const sql = 'SELECT * FROM users WHERE phone = ?';
    const [rows] = await db.execute(sql, [phone]);
    return rows[0];
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await db.execute(sql, [email]);
    return rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT id, username, phone, email, avatar, nickname, bio, followers_count, following_count, coins, level, exp, is_banned, is_verified, created_at, updated_at FROM users WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async updateProfile(id, updateData) {
    const { avatar, nickname, bio, gender, birthday } = updateData;
    const sql = `
      UPDATE users 
      SET avatar = ?, nickname = ?, bio = ?, gender = ?, birthday = ?
      WHERE id = ?
    `;
    await db.execute(sql, [avatar, nickname, bio, gender, birthday, id]);
  }

  static async updateCoins(id, coins) {
    const sql = 'UPDATE users SET coins = ? WHERE id = ?';
    await db.execute(sql, [coins, id]);
  }

  static async incrementFollowers(id) {
    const sql = 'UPDATE users SET followers_count = followers_count + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async decrementFollowers(id) {
    const sql = 'UPDATE users SET followers_count = followers_count - 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async incrementFollowing(id) {
    const sql = 'UPDATE users SET following_count = following_count + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async decrementFollowing(id) {
    const sql = 'UPDATE users SET following_count = following_count - 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async banUser(id) {
    const sql = 'UPDATE users SET is_banned = TRUE WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async unbanUser(id) {
    const sql = 'UPDATE users SET is_banned = FALSE WHERE id = ?';
    await db.execute(sql, [id]);
  }
}

module.exports = User;
