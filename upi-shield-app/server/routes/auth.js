const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const datastore = require('../services/datastore');
const { signToken, authenticate, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

const AVATAR_COLORS = ['#10b981', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b'];

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    const cleanEmail = String(email).toLowerCase().trim();
    const existing = await datastore.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const user = await datastore.createUser({
      name: String(name).trim().slice(0, 100),
      email: cleanEmail,
      passwordHash,
      role: 'user',
      phone: String(phone || '').trim().slice(0, 20),
      avatarColor,
    });

    await datastore.addActivity(user.id, 'auth', 'Joined UPI SHIELD', 'Account created securely');
    const token = signToken(user);
    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to register account right now.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await datastore.findUserByEmail(String(email).toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    await datastore.updateUser(user.id, { lastLoginAt: new Date().toISOString() });
    const token = signToken(user);
    return res.json({
      message: 'Signed in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  return res.json({ message: 'Signed out successfully.' });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: 'Please enter your registered email address.' });
    }
    const user = await datastore.findUserByEmail(String(email).toLowerCase().trim());
    if (!user) {
      // Do not leak account existence
      return res.json({
        message: 'If an account matches that email, a password reset token has been generated.',
      });
    }
    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await datastore.updateUser(user.id, { resetTokenHash: tokenHash, resetTokenExpires: expires });

    // In local/dev mode (no SMTP server configured), return token clearly marked as demo reset link
    const response = {
      message: 'Password reset link generated (valid for 15 minutes).',
    };
    if (process.env.NODE_ENV !== 'production') {
      response.demoResetToken = rawToken;
      response.note = 'Development mode: SMTP is not configured, so the one-time reset token is shown here for local testing.';
    }
    return res.json(response);
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Unable to process reset request.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Reset token and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }
    const tokenHash = crypto.createHash('sha256').update(String(token).trim()).digest('hex');
    const user = await datastore.findUserByResetTokenHash(tokenHash);
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token.' });
    }
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await datastore.updateUser(user.id, {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpires: null,
    });
    await datastore.addActivity(user.id, 'auth', 'Password reset completed', 'Security credentials updated');
    return res.json({ message: 'Password reset successful. You can now sign in with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Unable to reset password.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  return res.json({ user: req.user });
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, phone } = req.body || {};
    const patch = {};
    if (name && String(name).trim().length >= 2) patch.name = String(name).trim().slice(0, 100);
    if (typeof phone === 'string') patch.phone = phone.trim().slice(0, 20);
    const updated = await datastore.updateUser(req.user.id, patch);
    await datastore.addActivity(req.user.id, 'profile', 'Updated profile details', '');
    return res.json({ message: 'Profile updated.', user: sanitizeUser(updated) });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update profile.' });
  }
});

// PUT /api/auth/change-password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Provide current password and a new password (min 6 characters).' });
    }
    const user = await datastore.findUserById(req.user.id);
    const valid = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await datastore.updateUser(user.id, { passwordHash });
    await datastore.addActivity(req.user.id, 'auth', 'Changed account password', '');
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Could not change password.' });
  }
});

module.exports = router;
