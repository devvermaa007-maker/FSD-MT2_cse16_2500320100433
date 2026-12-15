const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

// POST - Place a new order
router.post('/', async (req, res) => {
    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                message: 'Username and products are required'
            });
        }

        let totalAmount = 0;
        const orderProducts = [];

        for (const item of products) {
            if (!mongoose.isValidObjectId(item.productId)) {
                return res.status(400).json({
                    message: 'Invalid product ID'
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({
                    message: 'Quantity must be greater than zero'
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            if (item.quantity > product.stock) {
                return res.status(400).json({
                    message: 'Insufficient stock'
                });
            }

            totalAmount += product.price * item.quantity;

            orderProducts.push({
                productId: product._id,
                quantity: item.quantity
            });
        }

        const order = await Order.create({
            userName,
            products: orderProducts,
            totalAmount,
            orderStatus: 'Pending'
        });

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// GET - Retrieve all orders
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('products.productId');

        res.status(200).json(orders);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

// GET - Retrieve order by ID
router.get('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findById(req.params.id)
            .populate('products.productId');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json(order);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});

module.exports = router;