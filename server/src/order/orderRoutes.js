const express = require('express');
const router = express.Router();
const orderController = require('./orderController');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

// Every order route needs a logged-in user
router.use(requireAuth);

router.post('/', orderController.createOrder);
router.get('/mine', orderController.getMyOrders);
router.get('/all', requireAdmin, orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.delete('/:id', requireAdmin, orderController.deleteOrder);

module.exports = router;
