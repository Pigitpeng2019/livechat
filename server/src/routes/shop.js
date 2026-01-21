const express = require('express');
const router = express.Router();
const ShopController = require('../controllers/ShopController');
const authMiddleware = require('../middleware/auth');

router.post('/rooms/:roomId/products', authMiddleware, ShopController.createProduct);

router.get('/rooms/:roomId/products', ShopController.getProducts);

router.put('/products/:id', authMiddleware, ShopController.updateProduct);

router.delete('/products/:id', authMiddleware, ShopController.deleteProduct);

router.post('/rooms/:roomId/products/:productId/orders', authMiddleware, ShopController.createOrder);

router.get('/rooms/:roomId/orders', ShopController.getOrders);

router.get('/my/orders', authMiddleware, ShopController.getMyOrders);

router.put('/orders/:id/status', authMiddleware, ShopController.updateOrderStatus);

router.get('/rooms/:roomId/sales', ShopController.getSales);

module.exports = router;
