const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || "skillgap_super_secret_key";
const googleClient = process.env.GOOGLE_CLIENT_ID
  ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
  : null;

const signAuthToken = (user) =>
  jwt.sign(
    { userId: user._id, role: user.role || 'user' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

// ==========================================
// POST /api/auth/register
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user (default role is 'user' and authProvider is 'local' from the Mongoose schema)
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      authProvider: 'local'
    });

    res.status(201).json({
      message: 'User registered successfully',
      userId: newUser._id
    });
  } catch (error) {
    console.error('❌ Register error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/login
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.password && user.authProvider === 'google') {
      return res.status(400).json({
        error: 'This account uses Google Sign-In. Please continue with Google.'
      });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signAuthToken(user);

    res.status(200).json({
      message: 'Login successful',
      token: token,
      // 🚨 CRITICAL: Must send the role to the frontend for the Admin Panel
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role, // <-- This allows the sidebar to show the Admin tab
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/google
// ==========================================
router.post('/google', async (req, res) => {
  try {
    if (!googleClient || !process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ error: 'GOOGLE_CLIENT_ID is not configured on server' });
    }

    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Google credential token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const normalizedEmail = (payload.email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({ error: 'Google account email not available' });
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: payload.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        googleId: payload.sub,
        authProvider: 'google',
        role: 'user',
        avatar: payload.picture
      });
    } else {
      let shouldSave = false;
      if (!user.googleId && payload.sub) {
        user.googleId = payload.sub;
        shouldSave = true;
      }
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
        shouldSave = true;
      }
      if (shouldSave) {
        await user.save();
      }
    }

    const token = signAuthToken(user);

    res.status(200).json({
      message: 'Google login successful',
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('❌ Google auth error:', error);
    res.status(401).json({ error: 'Invalid or expired Google token' });
  }
});

// ==========================================
// POST /api/auth/forgot-password
// ==========================================
router.post('/forgot-password', async (req, res) => {
  try {
    const normalizedEmail = (req.body.email || '').trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordExpires = Date.now() + 3600000; // 1 hour

    const user = await User.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          resetPasswordToken: resetToken,
          resetPasswordExpires: resetPasswordExpires
        }
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User with this email does not exist' });
    }

    res.status(200).json({
      message: 'Reset token generated',
      resetToken: resetToken
    });
  } catch (error) {
    console.error('❌ Forgot password error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/reset-password
// ==========================================
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOneAndUpdate(
      {
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() }
      },
      {
        $set: { password: newPassword },
        $unset: { resetPasswordToken: '', resetPasswordExpires: '' }
      },
      { new: true }
    );

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;