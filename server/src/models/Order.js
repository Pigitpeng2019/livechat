const db = require('../config/database');

class Order {
  static async create(orderData) {
    const { room_id, product_id, user_id, quantity, total_price } = orderData;
    const sql = `
      INSERT INTO orders (room_id, product_id, user_id, quantity, total_price, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `;
    const [result] = await db.execute(sql, [room_id, product_id, user_id, quantity, total_price]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM orders WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByUserId(userId) {
    const sql = `
      SELECT o.*, p.name as product_name, p.image as product_image 
      FROM orders o
      JOIN products p ON o.product_id = p.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows;
  }

  static async findByRoomId(roomId) {
    const sql = `
      SELECT o.*, p.name as product_name, p.image as product_image 
      FROM orders o
      JOIN products p ON o.product_id = p.id
      WHERE o.room_id = ?
      ORDER BY o.created_at DESC
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows;
  }

  static async updateStatus(id, status) {
    const sql = 'UPDATE orders SET status = ? WHERE id = ?';
    await db.execute(sql, [status, id]);
  }

  static async updatePaymentStatus(id) {
    const sql = 'UPDATE orders SET status = ? WHERE id = ?';
    await db.execute(sql, ['paid', id]);
  }

  static async getSalesByRoom(roomId) {
    const sql = `
      SELECT SUM(total_price) as total_sales, COUNT(*) as total_orders
      FROM orders
      WHERE room_id = ? AND status IN ('paid', 'shipped', 'completed')
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows[0];
  }
}

module.exports = Order;
