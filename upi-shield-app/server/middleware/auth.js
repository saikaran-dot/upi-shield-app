const jwt = require('jsonwebtoken');
const datastore = require('../services/datastore');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'upi_shield_dev_secret_change_in_production_2026';
}

function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id || user._id),
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    const payload = jwt.verify(token, getJwtSecret());
    const user = await datastore.findUserById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Session is no longer valid. Please sign in again.' });
    }
    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token. Please sign in again.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
    }
    next();
  };
}

function sanitizeUser(user) {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    avatarColor: user.avatarColor || '#10b981',
    points: user.points || 0,
    badges: Array.isArray(user.badges) ? user.badges : [],
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
  };
}

module.exports = { signToken, authenticate, requireRole, sanitizeUser };
