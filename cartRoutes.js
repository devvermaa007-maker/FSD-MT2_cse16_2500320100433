const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// POST - Add product to cart
router.post('/', async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || quantity === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stock === 0) {
            return res.status(400).json({
                message: "Product is out of stock"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Requested quantity exceeds available stock"
            });
        }

        const cart = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json({
            message: "Product added to cart",
            cart
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET - Get user cart
router.get('/:userName', async (req, res) => {
    try {
        const cart = await Cart.find({
            userName: req.params.userName
        }).populate('productId');

        res.status(200).json(cart);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT - Update cart quantity
router.put('/:id', async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid cart ID"
            });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        const cart = await Cart.findById(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        const product = await Product.findById(cart.productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stock === 0 || quantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient stock available"
            });
        }

        cart.quantity = quantity;
        await cart.save();

        res.status(200).json({
            message: "Cart quantity updated",
            cart
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE - Remove cart item
router.delete('/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid cart ID"
            });
        }

        const cart = await Cart.findByIdAndDelete(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.status(200).json({
            message: "Item removed from cart"
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;