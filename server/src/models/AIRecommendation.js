const db = require('../config/database');

class AIRecommendation {
  static async getUserBehavior(userId) {
    const sql = `
      SELECT 
        type,
        COUNT(*) as count,
        SUM(amount) as total_amount,
        AVG(amount) as avg_amount
      FROM analytics
      WHERE host_id = ?
      GROUP BY type
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows;
  }

  static async getUserInterests(userId) {
    const sql = `
      SELECT r.category, COUNT(*) as interaction_count
      FROM analytics a
      JOIN rooms r ON a.room_id = r.id
      WHERE a.host_id = ?
      GROUP BY r.category
      ORDER BY interaction_count DESC
      LIMIT 10
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows;
  }

  static async getSimilarUsers(userId, limit = 10) {
    const sql = `
      SELECT u2.id, u2.username, u2.nickname, u2.avatar,
             COUNT(DISTINCT a1.room_id) as common_rooms,
             COUNT(DISTINCT a2.room_id) as common_rooms_count
      FROM analytics a1
      JOIN analytics a2 ON a1.room_id = a2.room_id AND a1.host_id != a2.host_id
      JOIN users u2 ON a2.host_id = u2.id
      WHERE a1.host_id = ?
      GROUP BY u2.id, u2.username, u2.nickname, u2.avatar
      ORDER BY common_rooms DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [userId, limit]);
    return rows;
  }

  static async getPopularRooms(limit = 20) {
    const sql = `
      SELECT r.*, u.username as host_username, u.nickname as host_nickname, u.avatar as host_avatar
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live'
      ORDER BY (r.viewer_count * 0.4 + r.like_count * 0.3 + r.total_views * 0.2 + r.gift_income * 0.1) DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [limit]);
    return rows;
  }

  static async getCollaborativeRecommendations(userId, limit = 20) {
    const sql = `
      SELECT r.*, u.username as host_username, u.nickname as host_nickname, u.avatar as host_avatar,
             SUM(a.count) as interaction_score
      FROM analytics a
      JOIN rooms r ON a.room_id = r.id
      JOIN users u ON r.host_id = u.id
      WHERE a.host_id IN (
        SELECT DISTINCT a2.host_id
        FROM analytics a2
        WHERE a2.room_id IN (
          SELECT a3.room_id
          FROM analytics a3
          WHERE a3.host_id = ?
        )
        AND a2.host_id != ?
      )
      AND r.status = 'live'
      AND r.host_id != ?
      GROUP BY r.id, u.username, u.nickname, u.avatar
      ORDER BY interaction_score DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [userId, userId, userId, limit]);
    return rows;
  }

  static async getContentBasedRecommendations(userId, limit = 20) {
    const sql = `
      SELECT r.*, u.username as host_username, u.nickname as host_nickname, u.avatar as host_avatar,
             (
               SELECT COUNT(*)
               FROM analytics a
               JOIN rooms r2 ON a.room_id = r2.id
               WHERE a.host_id = ? AND r2.category = r.category
             ) * 0.5 +
             r.viewer_count * 0.3 +
             r.like_count * 0.2
             as score
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live'
      AND r.host_id != ?
      ORDER BY score DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [userId, userId, limit]);
    return rows;
  }

  static async getHybridRecommendations(userId, options = {}) {
    const { limit = 20, weights = { collaborative: 0.4, content: 0.3, popular: 0.2, social: 0.1 } } = options;

    const [collaborative, contentBased, popular, social] = await Promise.all([
      this.getCollaborativeRecommendations(userId, limit * 2),
      this.getContentBasedRecommendations(userId, limit * 2),
      this.getPopularRooms(limit * 2),
      this.getSocialRecommendations(userId, limit * 2)
    ]);

    const roomScores = new Map();

    collaborative.forEach(room => {
      const currentScore = roomScores.get(room.id) || 0;
      roomScores.set(room.id, currentScore + (room.interaction_score || 0) * weights.collaborative);
    });

    contentBased.forEach(room => {
      const currentScore = roomScores.get(room.id) || 0;
      roomScores.set(room.id, currentScore + (room.score || 0) * weights.content);
    });

    popular.forEach(room => {
      const currentScore = roomScores.get(room.id) || 0;
      roomScores.set(room.id, currentScore + (room.viewer_count || 0) * weights.popular);
    });

    social.forEach(room => {
      const currentScore = roomScores.get(room.id) || 0;
      roomScores.set(room.id, currentScore + (room.social_score || 0) * weights.social);
    });

    const recommendations = Array.from(roomScores.entries())
      .map(([roomId, score]) => ({
        roomId,
        score
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    const roomIds = recommendations.map(r => r.roomId);
    const sql = `
      SELECT r.*, u.username as host_username, u.nickname as host_nickname, u.avatar as host_avatar
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.id IN (${roomIds.map(() => '?').join(',')})
    `;
    const [rows] = await db.execute(sql, roomIds);

    return rows.map(room => ({
      ...room,
      ai_score: recommendations.find(r => r.roomId === room.id)?.score || 0
    }));
  }

  static async getSocialRecommendations(userId, limit = 20) {
    const sql = `
      SELECT r.*, u.username as host_username, u.nickname as host_nickname, u.avatar as host_avatar,
             COUNT(DISTINCT f.follower_id) as follower_count,
             (
               SELECT COUNT(*)
               FROM follows f2
               WHERE f2.following_id = r.host_id
               AND f2.follower_id IN (
                 SELECT f3.follower_id
                 FROM follows f3
                 WHERE f3.following_id = ?
               )
             ) * 10
             as social_score
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      JOIN follows f ON r.host_id = f.following_id
      WHERE r.status = 'live'
      AND r.host_id != ?
      GROUP BY r.id, u.username, u.nickname, u.avatar
      ORDER BY social_score DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [userId, userId, limit]);
    return rows;
  }

  static async updateUserFeedback(userId, roomId, feedback) {
    const { rating, clicked, watched } = feedback;
    
    const sql = `
      INSERT INTO ai_recommendation_feedback (user_id, room_id, rating, clicked, watched)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        rating = ?,
        clicked = ?,
        watched = ?,
        updated_at = NOW()
    `;
    await db.execute(sql, [userId, roomId, rating, clicked, watched, rating, clicked, watched]);
  }

  static async getRecommendationFeedback(userId, roomId) {
    const sql = `
      SELECT * FROM ai_recommendation_feedback
      WHERE user_id = ? AND room_id = ?
    `;
    const [rows] = await db.execute(sql, [userId, roomId]);
    return rows[0];
  }

  static async trainModel() {
    const sql = `
      SELECT 
        user_id,
        room_id,
        rating,
        clicked,
        watched,
        created_at
      FROM ai_recommendation_feedback
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `;
    const [rows] = await db.execute(sql);
    return rows;
  }
}

module.exports = AIRecommendation;
