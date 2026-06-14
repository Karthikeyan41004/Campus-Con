import Communication from '../models/Communication.js';

// @desc    Create a new communication post
// @route   POST /api/communications
// @access  Private
const createPost = async (req, res) => {
    const { title, content, category } = req.body;

    if (!title || !content || !category) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Role validation
    if (category === 'student' && req.user.role !== 'student') {
        return res.status(403).json({ message: 'Only students can post in the student category' });
    }
    if (category === 'staff' && req.user.role !== 'staff') {
        return res.status(403).json({ message: 'Only staff can post in the staff category' });
    }

    try {
        const post = await Communication.create({
            title,
            content,
            category,
            author: req.user._id,
            authorName: req.user.name,
            authorRole: req.user.role
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get communication posts by category
// @route   GET /api/communications/:category
// @access  Private
const getPosts = async (req, res) => {
    const { category } = req.params;

    // Access control
    if (category === 'student' && req.user.role !== 'student' && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Access denied to student category' });
    }
    if (category === 'staff' && req.user.role !== 'staff' && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Access denied to staff category' });
    }

    try {
        const posts = await Communication.find({ category }).sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

export { createPost, getPosts };
