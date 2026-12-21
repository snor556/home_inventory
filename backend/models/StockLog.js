const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    change: {
        type: Number,
        required: true
    },
    reason: {
        type: String,
        enum: ['bought', 'used', 'wasted'],
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('StockLog', stockLogSchema);
