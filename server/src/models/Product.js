const db = require('../config/database');

class Product {
  static async create(productData) {
    const { room_id, name, description, image, price, stock, link } = productData;
    const sql = `
      INSERT INTO products (room_id, name, description, image, price, stock, link)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [room_id, name, description, image, price, stock, link]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM products WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async findByRoomId(roomId) {
    const sql = `
      SELECT * FROM products 
      WHERE room_id = ? AND is_active = TRUE
      ORDER BY sort_order ASC
    `;
    const [rows] = await db.execute(sql, [roomId]);
    return rows;
  }

  static async update(id, productData) {
    const { name, description, image, price, stock, link, is_active, sort_order } = productData;
    const sql = `
      UPDATE products 
      SET name = ?, description = ?, image = ?, price = ?, stock = ?, link = ?, is_active = ?, sort_order = ?
      WHERE id = ?
    `;
    await db.execute(sql, [name, description, image, price, stock, link, is_active, sort_order, id]);
  }

  static async delete(id) {
    const sql = 'UPDATE products SET is_active = FALSE WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async incrementSales(id) {
    const sql = 'UPDATE products SET sales = sales + 1 WHERE id = ?';
    await db.execute(sql, [id]);
  }

  static async updateStock(id, quantity) {
    const sql = 'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?';
    const [result] = await db.execute(sql, [quantity, id, quantity]);
    return result.affectedRows > 0;
  }
}

module.exports = Product;
