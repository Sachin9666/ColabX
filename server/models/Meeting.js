const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    duration: { type: Number, default: 60 }, // in minutes
    participants: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['scheduled', 'live', 'ended'], default: 'scheduled' }
}, { timestamps: true });

module.exports = mongoose.model('Meeting', meetingSchema);
