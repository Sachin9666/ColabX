const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deadline: { type: Date },
    inviteCode: { type: String, unique: true, sparse: true }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
