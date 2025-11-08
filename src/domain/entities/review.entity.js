const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    buyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    ratingProduct: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    ratingSeller: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    }

});

reviewSchema.index({ productId: 1 });
reviewSchema.index({ buyerId: 1 });
reviewSchema.index({ sellerId: 1 });
module.exports = mongoose.model('Review', reviewSchema);