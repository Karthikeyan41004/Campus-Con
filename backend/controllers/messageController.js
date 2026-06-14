import Message from '../models/Message.js';

// @desc    Get messages between two users
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.user._id, receiver: req.params.userId },
                { sender: req.params.userId, receiver: req.user._id }
            ]
        }).sort({ createdAt: 1 }).populate('sender', 'name profilePicture').populate('receiver', 'name profilePicture');

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
    const { receiverId, content, itemId } = req.body;

    try {
        const message = new Message({
            sender: req.user._id,
            receiver: receiverId,
            content,
            item: itemId || undefined
        });

        const createdMessage = await message.save();

        // We should populate before returning
        const populatedMessage = await createdMessage.populate('sender', 'name profilePicture');

        res.status(201).json(populatedMessage);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get all conversations for a user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all messages where user is sender or receiver
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
            .sort({ createdAt: -1 })
            .populate('sender', 'name profilePicture')
            .populate('receiver', 'name profilePicture')
            .populate('item', 'title');

        const conversations = [];
        const seenUsers = new Set();

        messages.forEach(msg => {
            const otherUser = msg.sender._id.toString() === userId.toString() ? msg.receiver : msg.sender;
            const otherUserId = otherUser._id.toString();

            if (!seenUsers.has(otherUserId)) {
                seenUsers.add(otherUserId);
                conversations.push({
                    user: otherUser,
                    lastMessage: msg.content,
                    lastMessageTime: msg.createdAt,
                    item: msg.item
                });
            }
        });

        res.json(conversations);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

export { getMessages, sendMessage, getConversations };

