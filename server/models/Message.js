const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String },
    text: { type: String },
    type: { type: String, enum: ['text', 'code'], default: 'text' },
    content: { type: String }, // For code content
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' }, // Optional for global chat
    room: { type: String }, // Room identifier
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
