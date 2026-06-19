import mongoose from 'mongoose';

const allowedEmailSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: function (v) {
                const domain = process.env.COLLEGE_DOMAIN || 'msajce.edu';
                const parts = v.split('@');
                if (parts.length !== 2) return false;
                
                const [prefix, emailDomain] = parts;
                if (emailDomain !== domain) return false;
                
                // Determine the role from document context if available
                const currentRole = this ? (this.role || 'student') : 'student';
                
                if (currentRole === 'student') {
                    // Students must have a numeric prefix (e.g. roll number)
                    return /^\d+$/.test(prefix);
                }
                
                // Staff or admin can have standard alphanumeric email format
                return /^[a-zA-Z0-9._%+-]+$/.test(prefix);
            },
            message: props => {
                const domain = process.env.COLLEGE_DOMAIN || 'msajce.edu';
                return `${props.value} is not a valid email format! Student emails must use a numeric roll number (e.g., 311822104001@${domain}).`;
            }
        }
    },
    role: {
        type: String,
        required: true,
        enum: ['student', 'staff', 'admin'],
        default: 'student'
    }
}, { timestamps: true });

const AllowedEmail = mongoose.model('AllowedEmail', allowedEmailSchema);
export default AllowedEmail;
