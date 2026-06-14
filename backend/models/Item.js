import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Books', 'Electronics', 'Sports', 'Hostel Items', 'Others'],
        required: true
    },
    condition: {
        type: String,
        enum: ['New', 'Used'],
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    images: [{
        type: String
    }],
    contactPreference: {
        type: String,
        enum: ['Chat', 'Phone', 'Email'],
        default: 'Chat'
    },
    location: {
        type: String,
        required: true
    },
    isSold: {
        type: Boolean,
        default: false
    },
    views: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const Item = mongoose.model('Item', itemSchema);
export default Item;
