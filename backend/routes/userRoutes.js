import express from 'express';
import {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    getUsers,
    blockUser,
    getAllowedEmails,
    addAllowedEmail,
    deleteAllowedEmail
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', loginUser);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/:id/block').put(protect, admin, blockUser);

router.route('/allowed').get(protect, admin, getAllowedEmails).post(protect, admin, addAllowedEmail);
router.route('/allowed/:id').delete(protect, admin, deleteAllowedEmail);

export default router;
