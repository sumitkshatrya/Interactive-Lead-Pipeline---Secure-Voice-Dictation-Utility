const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN, ADMIN_INVITE_CODE } = require('../config/env');
const { asyncHandler } = require('../utils/asyncHandler');
const { requireFields } = require('../middleware/validators');
const LoginHistory = require('../models/LoginHistory');
const User = require('../models/User');

function createToken(subject, role, username) {
  return jwt.sign({ sub: subject, role, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function publicUser(user) {
  return { id: user._id.toString(), username: user.username, role: user.role };
}

function validateCredentials(body) {
  requireFields(body, ['username', 'password']);
  if (typeof body.username !== 'string' || typeof body.password !== 'string') {
    const error = new Error('Username and password must be text values');
    error.statusCode = 400;
    throw error;
  }
  return { username: body.username.trim().toLowerCase(), password: body.password };
}

const signup = asyncHandler(async (req, res) => {
  const { username, password } = validateCredentials(req.body);
  const { requestedRole, adminInviteCode } = req.body;
  let role = 'user';

  if (requestedRole === 'admin') {
    if (adminInviteCode !== ADMIN_INVITE_CODE) return res.status(403).json({ message: 'Invalid admin invite code' });
    role = 'admin';
  }

  const existing = await User.findOne({ username });
  if (existing) return res.status(409).json({ message: 'Username is already in use' });

  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 12), role });
  return res.status(201).json({ token: createToken(user._id.toString(), user.role, user.username), user: publicUser(user) });
});

const login = asyncHandler(async (req, res) => {
  const { username, password } = validateCredentials(req.body);

  const user = await User.findOne({ username }).select('+passwordHash');
  const success = user && (await bcrypt.compare(password, user.passwordHash));

  // Log login attempt
  await LoginHistory.create({
    userId: user?._id?.toString(),
    username,
    success,
  }).catch(err => console.error('Failed to log login history:', err));

  if (!success) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // If successful, attach user to request (though not strictly needed here as we're returning)
  return res.json({ token: createToken(user._id.toString(), user.role, user.username), user: publicUser(user) });
});

module.exports = { login, signup };
