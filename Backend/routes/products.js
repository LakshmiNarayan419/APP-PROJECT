const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

router.get('/', async (req, res) => {
    const products = await Product.find({});
    res.json(products);
});

router.get('/:id', async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) res.json(product);
    else res.status(404).json({ message: 'Product not found' });
});

router.post('/', protect, async (req, res) => {
    const { name, description, price, image, stock } = req.body;
    const product = new Product({ name, description, price, image, stock });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

router.put('/:id', protect, async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        Object.assign(product, req.body);
        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else res.status(404).json({ message: 'Product not found' });
});

router.delete('/:id', protect, async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        await product.remove();
        res.json({ message: 'Product removed' });
    } else res.status(404).json({ message: 'Product not found' });
});

module.exports = router;