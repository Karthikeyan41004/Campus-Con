import mongoose from 'mongoose';

const communicationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['student', 'staff', 'common']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    authorName: {
        type: String,
        required: true
    },
    authorRole: {
        type: String,
        required: true
    }
}, { timestamps: true });

const Communication = mongoose.model('Communication', communicationSchema);
export default Communication;
