const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { fullName, username, email, password, role } = req.body;

        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User with this email or username already exists' });
        }

        const user = await User.create({ fullName, username, email, password, role });
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            token,
            user: { id: user._id, fullName: user.fullName, username: user.username, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Please enter username and password' });
        }

        const user = await User.findOne({ $or: [{ username }, { email: username }] }).select('+password');
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (!user.isActive) {
            return res.status(401).json({ success: false, message: 'Account is deactivated. Contact admin.' });
        }

        const token = generateToken(user._id);
        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user._id, fullName: user.fullName, username: user.username, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/auth/me
router.get('/me', protect, async (req, res) => {
    res.json({ success: true, user: req.user });
});

// @route POST /api/auth/logout
router.post('/logout', protect, (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
