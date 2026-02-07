const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        console.log(`Register attempt: ${email}`);

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ name, email, password: hashedPassword });
        console.log(`Register success: ${email}`);
        res.status(201).json({ user, token: 'fake-jwt-token-register' });
    } catch (err) {
        console.error(`Register error: ${err.message}`);
        if (err.code === 11000) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }
        res.status(400).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`Login attempt: ${email}`);
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`Login failed: User not found for ${email}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            console.log(`Login failed: Invalid credentials for ${email}`);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // TODO: Generate real JWT
        res.json({ user, token: 'fake-jwt-token-login' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Profile
router.put('/:id', async (req, res) => {
    try {
        const { name, email, bio } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, bio },
            { new: true }
        );
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Change Password
router.put('/change-password/:id', async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) return res.status(404).json({ error: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Incorrect current password' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
