import express from 'express';
import { getMessages, sendMessage, getConversations } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/conversations').get(protect, getConversations);
router.route('/:userId').get(protect, getMessages);
router.route('/').post(protect, sendMessage);

export default router;

