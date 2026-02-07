// Core Server Entry Point
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all for dev simplicity, restrict in prod
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/meetings', require('./routes/meetings'));

// Basic Route
app.get('/', (req, res) => {
    res.send('Project Management App API is running');
});

const Message = require('./models/Message');

// Socket.io connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`User ${socket.id} joined room: ${room}`);
        // Notify others in the room that a new user has joined
        socket.to(room).emit('user-connected', socket.id);
    });

    // Handle WebRTC signaling
    socket.on('offer', (data) => {
        const { offer, to } = data;
        socket.to(to).emit('offer', { offer, from: socket.id });
    });

    socket.on('answer', (data) => {
        const { answer, to } = data;
        socket.to(to).emit('answer', { answer, from: socket.id });
    });

    socket.on('ice-candidate', (data) => {
        const { candidate, to } = data;
        socket.to(to).emit('ice-candidate', { candidate, from: socket.id });
    });

    socket.on('send_message', async (data) => {
        const { room, sender, senderName, text, type, content } = data;

        // Save message to DB
        const message = await Message.create({
            sender,
            senderName,
            text,
            type,
            content,
            room
        });

        // Broadcast to room
        io.to(room).emit('receive_message', message);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/project_mgmt_app';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });
