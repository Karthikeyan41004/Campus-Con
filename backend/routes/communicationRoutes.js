import express from 'express';
import { createPost, getPosts } from '../controllers/communicationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createPost);

router.route('/:category')
    .get(protect, getPosts);

export default router;
