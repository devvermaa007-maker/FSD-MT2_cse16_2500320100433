const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },

    products: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    }],

    totalAmount: {
        type: Number,
        required: true
    },

    orderStatus: {
        type: String,
        default: 'Pending'
    },

    orderDate: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);