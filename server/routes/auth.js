const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const logger = require('../utils/logger'); // 🚨 Import Winston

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
      logger.warn('Registration failed: Missing fields');
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      logger.warn(`Registration failed: User already exists (${normalizedEmail})`);
      return res.status(400).json({ error: 'User already exists' });
    }

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      authProvider: 'local'
    });

    logger.info(`New user registered: ${normalizedEmail}`);

    res.status(201).json({
      message: 'User registered successfully',
      userId: newUser._id
    });
  } catch (error) {
    logger.error('Registration Error:', error);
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
      logger.warn(`Login failed: User not found (${normalizedEmail})`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.password && user.authProvider === 'google') {
      logger.warn(`Login failed: Google account used for local login (${normalizedEmail})`);
      return res.status(400).json({
        error: 'This account uses Google Sign-In. Please continue with Google.'
      });
    }

    if (user.password !== password) {
      logger.warn(`Login failed: Invalid password for (${normalizedEmail})`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signAuthToken(user);
    logger.info(`User logged in: ${normalizedEmail} (Role: ${user.role})`);

    res.status(200).json({
      message: 'Login successful',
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
    logger.error('Login Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// POST /api/auth/google
// ==========================================
router.post('/google', async (req, res) => {
  try {
    if (!googleClient || !process.env.GOOGLE_CLIENT_ID) {
      logger.error('Google Auth Error: GOOGLE_CLIENT_ID missing');
      return res.status(500).json({ error: 'GOOGLE_CLIENT_ID is not configured on server' });
    }

    const { credential } = req.body;
    if (!credential) {
      logger.warn('Google Auth failed: No credential provided');
      return res.status(400).json({ error: 'Google credential token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const normalizedEmail = (payload.email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      logger.warn('Google Auth failed: Email not available');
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
      logger.info(`New Google user registered: ${normalizedEmail}`);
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
      logger.info(`Google user logged in: ${normalizedEmail}`);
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
    logger.error('Google auth error:', error);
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
      logger.warn('Forgot password failed: Email missing');
      return res.status(400).json({ error: 'Email is required' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordExpires = Date.now() + 3600000;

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
      logger.warn(`Forgot password failed: User not found (${normalizedEmail})`);
      return res.status(404).json({ error: 'User with this email does not exist' });
    }

    logger.info(`Password reset token generated for: ${normalizedEmail}`);

    res.status(200).json({
      message: 'Reset token generated',
      resetToken: resetToken
    });
  } catch (error) {
    logger.error('Forgot password error:', error);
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
      logger.warn('Password reset failed: Invalid or expired token');
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    logger.info(`Password successfully reset for user: ${user.email}`);

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;