import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: function (v) {
                // Skip validation if not modified or new to allow existing users with other domains
                if (this && !this.isNew && !this.isModified('email')) {
                    return true;
                }
                // Allows any standard email format for easier local testing, or enforces domain if set
                const domain = process.env.COLLEGE_DOMAIN;
                if (domain) {
                    return v.endsWith(`@${domain}`);
                }
                return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/.test(v);
            },
            message: props => process.env.COLLEGE_DOMAIN
                ? `${props.value} is not a valid ${process.env.COLLEGE_DOMAIN} email!`
                : `${props.value} is not a valid email address!`
        }
    },
    password: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: String,
        required: true
    },
    profilePicture: {
        type: String,
        default: 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        required: true,
        enum: ['student', 'staff', 'admin'],
        default: 'student'
    },
    isBlocked: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        throw error;
    }
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
