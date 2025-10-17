const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, async (req, res) => {
    const { products, totalAmount } = req.body;
    const order = new Order({ user: req.user._id, products, totalAmount });
    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
});

router.get('/myorders', protect, async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).populate('products.product');
    res.json(orders);
});

module.exports = router;