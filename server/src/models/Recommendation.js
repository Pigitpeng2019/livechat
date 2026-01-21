const db = require('../config/database');

class Recommendation {
  static async getRecommendedRooms(userId, options = {}) {
    const { limit = 20, type = 'all' } = options;
    
    let sql = `
      SELECT r.*, 
             u.username as host_username,
             u.nickname as host_nickname,
             u.avatar as host_avatar,
             (SELECT COUNT(*) FROM follows WHERE follower_id = ? AND following_id = r.host_id) as is_following,
             (SELECT COUNT(*) FROM likes WHERE room_id = r.id) as like_count,
             (SELECT COUNT(*) FROM rooms WHERE host_id = r.host_id) as room_count
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live'
    `;
    
    const params = [userId];
    
    switch (type) {
      case 'following':
        sql += ` AND r.host_id IN (SELECT following_id FROM follows WHERE follower_id = ?)`;
        params.push(userId);
        break;
      case 'popular':
        sql += ` ORDER BY r.viewer_count DESC`;
        break;
      case 'new':
        sql += ` ORDER BY r.created_at DESC`;
        break;
      case 'category':
        if (options.category) {
          sql += ` AND r.category = ?`;
          params.push(options.category);
        }
        sql += ` ORDER BY r.viewer_count DESC`;
        break;
      default:
        sql += `
          ORDER BY (
            (r.viewer_count * 0.4) +
            (r.like_count * 0.3) +
            (r.total_views * 0.2) +
            (IF(is_following > 0, 100, 0) * 0.1)
          ) DESC
        `;
    }
    
    sql += ` LIMIT ?`;
    params.push(parseInt(limit));
    
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  static async getPersonalizedRecommendations(userId, options = {}) {
    const { limit = 20 } = options;
    
    const sql = `
      SELECT r.*, 
             u.username as host_username,
             u.nickname as host_nickname,
             u.avatar as host_avatar,
             (SELECT COUNT(*) FROM follows WHERE follower_id = ? AND following_id = r.host_id) as is_following,
             (SELECT COUNT(*) FROM likes WHERE room_id = r.id AND user_id = ?) as is_liked,
             (
               SELECT COUNT(*) 
               FROM gift_records gr 
               WHERE gr.room_id = r.id AND gr.sender_id = ?
             ) * 10 +
             (
               SELECT COUNT(*) 
               FROM chat_messages cm 
               WHERE cm.room_id = r.id AND cm.user_id = ?
             ) * 5 +
             r.viewer_count * 3 +
             r.like_count * 2 +
             r.total_views * 1
             as score
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live'
      ORDER BY score DESC
      LIMIT ?
    `;
    
    const [rows] = await db.execute(sql, [userId, userId, userId, userId, parseInt(limit)]);
    return rows;
  }

  static async getSimilarRooms(roomId, options = {}) {
    const { limit = 10 } = options;
    
    const sql = `
      SELECT r.*, 
             u.username as host_username,
             u.nickname as host_nickname,
             u.avatar as host_avatar,
             (
               SELECT COUNT(*) 
               FROM likes l1 
               WHERE l1.room_id = ? AND l1.user_id IN (
                 SELECT l2.user_id 
                 FROM likes l2 
                 WHERE l2.room_id = r.id
               )
             ) * 5 +
             (
               SELECT COUNT(*) 
               FROM follows f 
               WHERE f.follower_id IN (
                 SELECT f2.follower_id 
                 FROM follows f2 
                 WHERE f2.following_id = r.host_id
               ) AND f.following_id = r.host_id
             ) * 3 +
             IF(r.category = (SELECT category FROM rooms WHERE id = ?), 10, 0) +
             IF(r.host_id = (SELECT host_id FROM rooms WHERE id = ?), 5, 0)
             as similarity
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live' AND r.id != ?
      ORDER BY similarity DESC
      LIMIT ?
    `;
    
    const [rows] = await db.execute(sql, [roomId, roomId, roomId, roomId, parseInt(limit)]);
    return rows;
  }

  static async getTrendingRooms(options = {}) {
    const { limit = 20, timeRange = 'daily' } = options;
    
    let timeCondition = '';
    switch (timeRange) {
      case 'hourly':
        timeCondition = 'r.created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)';
        break;
      case 'daily':
        timeCondition = 'r.created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
        break;
      case 'weekly':
        timeCondition = 'r.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        break;
      case 'monthly':
        timeCondition = 'r.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        break;
    }
    
    const sql = `
      SELECT r.*, 
             u.username as host_username,
             u.nickname as host_nickname,
             u.avatar as host_avatar,
             (r.viewer_count * 0.5 + r.like_count * 0.3 + r.gift_income * 0.2) as trend_score
      FROM rooms r
      JOIN users u ON r.host_id = u.id
      WHERE r.status = 'live' AND ${timeCondition}
      ORDER BY trend_score DESC
      LIMIT ?
    `;
    
    const [rows] = await db.execute(sql, [parseInt(limit)]);
    return rows;
  }

  static async updateRoomScore(roomId, score) {
    const sql = 'UPDATE rooms SET score = ? WHERE id = ?';
    await db.execute(sql, [score, roomId]);
  }

  static async getCategories() {
    const sql = `
      SELECT category, COUNT(*) as room_count
      FROM rooms
      WHERE status = 'live' AND category IS NOT NULL
      GROUP BY category
      ORDER BY room_count DESC
    `;
    const [rows] = await db.execute(sql);
    return rows;
  }
}

module.exports = Recommendation;
