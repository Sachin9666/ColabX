const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');

// Middleware to verify token (Mock for now, needs real JWT verification)
// For speed, assuming req.body contains userId or we trust the client for this specific MVP prototype. 
// In prod, use `jsonwebtoken.verify`.

const auth = require('../middleware/auth');
const crypto = require('crypto');

const mongoose = require('mongoose');

// Get all projects for current user
router.get('/', auth, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        if (!userId) return res.status(401).json({ error: 'User ID not found in token' });

        const projects = await Project.find({
            members: new mongoose.Types.ObjectId(userId)
        }).populate('members', 'name email').sort({ createdAt: -1 });
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get single project (must be member)
router.get('/:id', auth, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        if (!userId) return res.status(401).json({ error: 'User ID not found' });

        const project = await Project.findById(req.params.id).populate('members', 'name email');
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (!project.members.some(m => m._id.toString() === userId)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create project
router.post('/', auth, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        if (!userId) return res.status(401).json({ error: 'User ID not found' });

        const { title, description, deadline } = req.body;
        const inviteCode = crypto.randomBytes(4).toString('hex');
        const project = await Project.create({
            title,
            description,
            members: [new mongoose.Types.ObjectId(userId)],
            createdBy: new mongoose.Types.ObjectId(userId),
            deadline,
            inviteCode
        });
        res.status(201).json(project);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get project preview by invite code
router.get('/invite/:inviteCode', auth, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        const project = await Project.findOne({ inviteCode: req.params.inviteCode })
            .populate('createdBy', 'name')
            .select('title createdBy members');

        if (!project) return res.status(404).json({ error: 'Invalid invite code' });

        const isMember = project.members.some(m => m.toString() === userId);

        res.json({
            id: project._id,
            title: project.title,
            owner: project.createdBy?.name || 'Unknown',
            isMember
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Join project via invite code
router.post('/join/:inviteCode', auth, async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        if (!userId) return res.status(401).json({ error: 'User ID not found' });

        const project = await Project.findOne({ inviteCode: req.params.inviteCode });
        if (!project) return res.status(404).json({ error: 'Invalid invite code' });

        if (project.members.some(memberId => memberId.toString() === userId)) {
            console.log(`User ${userId} already a member of ${project.title}`);
            const populatedProject = await project.populate('members', 'name email');
            return res.json({ message: 'Already a member', project: populatedProject });
        }

        console.log(`Adding User ${userId} to project ${project.title}`);
        project.members.push(new mongoose.Types.ObjectId(userId));
        await project.save();

        const updatedProject = await project.populate('members', 'name email');
        console.log(`Updated member count for ${project.title}: ${updatedProject.members.length}`);

        res.json({ message: 'Joined project successfully', project: updatedProject });
    } catch (err) {
        console.error('Join error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Regenerate invite code
router.post('/:id/regenerate-invite-code', auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (project.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Only owner can regenerate invite code' });
        }

        project.inviteCode = crypto.randomBytes(4).toString('hex');
        await project.save();
        res.json({ inviteCode: project.inviteCode });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update project
router.put('/:id', auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (project.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Only owner can update project' });
        }

        Object.assign(project, req.body);
        await project.save();
        const updatedProject = await project.populate('members', 'name email');
        res.json(updatedProject);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (project.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Only owner can delete project' });
        }

        await project.deleteOne();
        res.json({ message: 'Project deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
