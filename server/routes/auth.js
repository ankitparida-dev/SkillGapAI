const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); 
const User = require('../models/User');

const JWT_SECRET = "skillgap_super_secret_key";

// ==========================================
// POST /api/auth/register
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user (default role is 'user' from the Mongoose schema)
    const newUser = await User.create({ name, email, password });

    res.status(201).json({
      message: 'User registered successfully',
      userId: newUser._id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/login
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      message: 'Login successful',
      token: token,
      // 🚨 CRITICAL: Must send the role to the frontend for the Admin Panel
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role // <-- This allows the sidebar to show the Admin tab
      } 
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/forgot-password
// ==========================================
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'User with this email does not exist' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    res.status(200).json({ 
      message: 'Reset token generated', 
      resetToken: resetToken
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/reset-password
// ==========================================
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    const user = await User.findOne({ 
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successful' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;