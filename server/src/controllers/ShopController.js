const Product = require('../models/Product');
const Order = require('../models/Order');
const Room = require('../models/Room');
const logger = require('../utils/logger');

class ShopController {
  static async createProduct(req, res) {
    try {
      const { roomId } = req.params;
      const userId = req.user.userId;
      const { name, description, image, price, stock, link } = req.body;

      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      const productId = await Product.create({
        room_id: roomId,
        name,
        description,
        image,
        price,
        stock,
        link
      });

      res.json({
        success: true,
        message: 'Product created successfully',
        data: { productId }
      });
    } catch (error) {
      logger.error('Create product error:', error);
      res.status(500).json({ error: 'Failed to create product' });
    }
  }

  static async getProducts(req, res) {
    try {
      const { roomId } = req.params;

      const products = await Product.findByRoomId(roomId);

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      logger.error('Get products error:', error);
      res.status(500).json({ error: 'Failed to get products' });
    }
  }

  static async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const { name, description, image, price, stock, link, is_active, sort_order } = req.body;

      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const room = await Room.findById(product.room_id);
      if (room.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await Product.update(id, {
        name,
        description,
        image,
        price,
        stock,
        link,
        is_active,
        sort_order
      });

      res.json({
        success: true,
        message: 'Product updated successfully'
      });
    } catch (error) {
      logger.error('Update product error:', error);
      res.status(500).json({ error: 'Failed to update product' });
    }
  }

  static async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const room = await Room.findById(product.room_id);
      if (room.host_id !== userId) {
        return res.status(403).json({ error: 'Permission denied' });
      }

      await Product.delete(id);

      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      logger.error('Delete product error:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  }

  static async createOrder(req, res) {
    try {
      const { roomId, productId } = req.params;
      const userId = req.user.userId;
      const { quantity = 1 } = req.body;

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      if (product.stock < quantity) {
        return res.status(400).json({ error: 'Insufficient stock' });
      }

      const totalPrice = product.price * quantity;

      const orderId = await Order.create({
        room_id: roomId,
        product_id: productId,
        user_id: userId,
        quantity,
        total_price: totalPrice
      });

      await Product.updateStock(productId, quantity);
      await Product.incrementSales(productId);

      res.json({
        success: true,
        message: 'Order created successfully',
        data: { orderId, totalPrice }
      });
    } catch (error) {
      logger.error('Create order error:', error);
      res.status(500).json({ error: 'Failed to create order' });
    }
  }

  static async getOrders(req, res) {
    try {
      const { roomId } = req.params;

      const orders = await Order.findByRoomId(roomId);

      res.json({
        success: true,
        data: orders
      });
    } catch (error) {
      logger.error('Get orders error:', error);
      res.status(500).json({ error: 'Failed to get orders' });
    }
  }

  static async getMyOrders(req, res) {
    try {
      const userId = req.user.userId;

      const orders = await Order.findByUserId(userId);

      res.json({
        success: true,
        data: orders
      });
    } catch (error) {
      logger.error('Get my orders error:', error);
      res.status(500).json({ error: 'Failed to get orders' });
    }
  }

  static async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const { status } = req.body;

      const order = await Order.findById(id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      await Order.updateStatus(id, status);

      res.json({
        success: true,
        message: 'Order status updated successfully'
      });
    } catch (error) {
      logger.error('Update order status error:', error);
      res.status(500).json({ error: 'Failed to update order status' });
    }
  }

  static async getSales(req, res) {
    try {
      const { roomId } = req.params;

      const sales = await Order.getSalesByRoom(roomId);

      res.json({
        success: true,
        data: sales
      });
    } catch (error) {
      logger.error('Get sales error:', error);
      res.status(500).json({ error: 'Failed to get sales' });
    }
  }
}

module.exports = ShopController;
