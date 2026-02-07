const express = require('express');
const router = express.Router();
const Meeting = require('../models/Meeting');

// Get all meetings
router.get('/', async (req, res) => {
    try {
        const meetings = await Meeting.find().sort({ date: 1, startTime: 1 });
        res.json(meetings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create meeting
router.post('/', async (req, res) => {
    try {
        const meeting = await Meeting.create(req.body);
        res.status(201).json(meeting);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete meeting
router.delete('/:id', async (req, res) => {
    try {
        const meeting = await Meeting.findByIdAndDelete(req.params.id);
        if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
        res.json({ message: 'Meeting deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
