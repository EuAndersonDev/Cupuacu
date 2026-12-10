const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, requireSelfOrAdmin } = require('../middleware/auth');

// Prefixo /orders para não capturar qualquer caminho da raiz (antes era "/:orderId")
router.use('/orders', authenticate);

router.post('/orders', orderController.createOrder);
router.get('/orders/user/:userId', requireSelfOrAdmin('userId'), orderController.getOrdersByUser);
router.get('/orders/:orderId', orderController.getOrderDetails);
router.put('/orders/:orderId', orderController.updateOrder);
router.delete('/orders/:orderId', orderController.deleteOrder);

module.exports = router;
