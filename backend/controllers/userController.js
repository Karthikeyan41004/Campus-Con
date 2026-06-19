import User from '../models/User.js';
import AllowedEmail from '../models/AllowedEmail.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password, department, year } = req.body;

    try {
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const userExists = await User.findOne({ email: normalizedEmail });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Verify email is in the AllowedEmail whitelist
        const allowedEmail = await AllowedEmail.findOne({ email: normalizedEmail });
        if (!allowedEmail) {
            return res.status(400).json({
                message: 'Registration failed: This email is not pre-approved by the Admin. Please contact the administrator.'
            });
        }

        // Role is strictly dictated by the administrator whitelist to prevent spoofing
        const role = allowedEmail.role;

        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            department,
            year,
            role,
            isAdmin: role === 'admin'
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                department: user.department,
                year: user.year,
                profilePicture: user.profilePicture,
                isAdmin: user.isAdmin,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: normalizedEmail });

        if (user && (await user.matchPassword(password))) {
            if (user.isBlocked) {
                return res.status(403).json({ message: 'User has been blocked by Admin' });
            }

            // Check if email is still in the AllowedEmail whitelist
            const allowed = await AllowedEmail.findOne({ email: normalizedEmail });
            if (!allowed) {
                return res.status(403).json({
                    message: 'Access denied: Your email is no longer on the pre-approved whitelist.'
                });
            }
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                department: user.department,
                year: user.year,
                profilePicture: user.profilePicture,
                isAdmin: user.isAdmin,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                department: user.department,
                year: user.year,
                profilePicture: user.profilePicture,
                isAdmin: user.isAdmin,
                role: user.role
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.department = req.body.department || user.department;
            user.year = req.body.year || user.year;
            if (req.body.profilePicture) {
                user.profilePicture = req.body.profilePicture;
            }
            if (req.body.password) {
                // Verify current password first
                if (!req.body.currentPassword) {
                    return res.status(400).json({ message: 'Current password is required to change password' });
                }
                const isMatch = await user.matchPassword(req.body.currentPassword);
                if (!isMatch) {
                    return res.status(400).json({ message: 'Incorrect current password' });
                }
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                department: updatedUser.department,
                year: updatedUser.year,
                profilePicture: updatedUser.profilePicture,
                isAdmin: updatedUser.isAdmin,
                role: updatedUser.role,
                token: generateToken(updatedUser._id)
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Block or Unblock user
// @route   PUT /api/users/:id/block
// @access  Private/Admin
const blockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.isBlocked = !user.isBlocked;
            const updatedUser = await user.save();
            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get all allowed emails
// @route   GET /api/users/allowed
// @access  Private/Admin
const getAllowedEmails = async (req, res) => {
    try {
        const emails = await AllowedEmail.find({}).sort({ createdAt: -1 });
        res.json(emails);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Add email to allowed list
// @route   POST /api/users/allowed
// @access  Private/Admin
const addAllowedEmail = async (req, res) => {
    const { email, role } = req.body;
    try {
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }
        const normalizedEmail = email.trim().toLowerCase();
        
        const emailExists = await AllowedEmail.findOne({ email: normalizedEmail });
        if (emailExists) {
            return res.status(400).json({ message: 'Email is already in the allowed list' });
        }
        
        const allowed = await AllowedEmail.create({
            email: normalizedEmail,
            role: role || 'student'
        });
        
        res.status(201).json(allowed);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Delete email from allowed list
// @route   DELETE /api/users/allowed/:id
// @access  Private/Admin
const deleteAllowedEmail = async (req, res) => {
    try {
        const allowed = await AllowedEmail.findById(req.params.id);
        if (allowed) {
            if (allowed.email === req.user.email) {
                return res.status(400).json({ message: 'You cannot remove your own email from the whitelist' });
            }
            await allowed.deleteOne();
            res.json({ message: 'Email removed from allowed list' });
        } else {
            res.status(404).json({ message: 'Email not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Seed allowed emails with existing users if empty
const seedAllowedEmails = async () => {
    try {
        const count = await AllowedEmail.countDocuments();
        if (count === 0) {
            console.log('AllowedEmail collection is empty. Checking for existing users to seed...');
            const users = await User.find({});
            if (users.length > 0) {
                const seedData = users.map(user => ({
                    email: user.email.toLowerCase(),
                    role: user.isAdmin ? 'admin' : user.role
                }));
                // Bypassing individual validators since some existing testing emails might have different formats
                await AllowedEmail.insertMany(seedData, { ordered: false });
                console.log(`Successfully seeded ${seedData.length} existing users to AllowedEmail whitelist.`);
            } else {
                const domain = process.env.COLLEGE_DOMAIN || 'msajce.edu';
                const defaultAdminEmail = `admin@${domain}`;
                await AllowedEmail.create({
                    email: defaultAdminEmail,
                    role: 'admin'
                });
                console.log(`No users found. Seeded default admin email: ${defaultAdminEmail} to whitelist.`);
            }
        }
    } catch (error) {
        console.error('Error seeding AllowedEmail collection:', error.message);
    }
};

export { registerUser, loginUser, getUserProfile, updateUserProfile, getUsers, blockUser, getAllowedEmails, addAllowedEmail, deleteAllowedEmail, seedAllowedEmails };
