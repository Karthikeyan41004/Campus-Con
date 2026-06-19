import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import fs from 'fs';
import userRoutes from './routes/userRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { seedAllowedEmails } from './controllers/userController.js';

import messageRoutes from './routes/messageRoutes.js';
import communicationRoutes from './routes/communicationRoutes.js';

dotenv.config();

// Create uploads folder if it doesn't exist
const __dirname = path.resolve();
const uploadDir = path.join(__dirname, '/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}


const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
    const log = `${new Date().toISOString()} - ${req.method} ${req.originalUrl}\n`;
    fs.appendFileSync(path.join(__dirname, 'logs.txt'), log);
    next();
});

// Error logging helper
export const logError = (msg) => {
    const log = `${new Date().toISOString()} - ERROR: ${msg}\n`;
    fs.appendFileSync(path.join(__dirname, 'logs.txt'), log);
};

app.use('/api/users', userRoutes);


app.use('/api/items', itemRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/communications', communicationRoutes);

app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

import { notFound, errorHandler } from './middleware/errorMiddleware.js';
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
console.log('Connecting to MongoDB at:', process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus-exchange');
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus-exchange')
    .then(() => {
        console.log('Connected to MongoDB successfully');
        // Seed allowed emails whitelist on startup
        seedAllowedEmails();
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });


// Basic route
app.get('/', (req, res) => {
    res.send('Campus Exchange API is running...');
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('setup', (userData) => {
        socket.join(userData._id);
        console.log('User setup for:', userData._id);
        socket.emit('connected');
    });

    socket.on('join chat', (room) => {
        socket.join(room);
        console.log('User Joined Room: ' + room);
    });

    socket.on('send_message', (data) => {
        // data: { receiverId, message: {} }
        console.log('Message sent to:', data.receiverId);
        socket.to(data.receiverId).emit('receive_message', data.message);
    });


    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
