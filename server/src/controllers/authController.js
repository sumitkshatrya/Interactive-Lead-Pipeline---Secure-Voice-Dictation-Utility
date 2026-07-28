import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields } from '../middleware/validators.js';
import User from '../models/User.js';

function createToken(subject, role, username) {
  return jwt.sign({ sub: subject, role, username }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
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

export const signup = asyncHandler(async (req, res) => {
  const { username, password } = validateCredentials(req.body);
  const { adminInviteCode } = req.body;
  let role = 'user';

  // Only check for admin role if an invite code is provided
  if (adminInviteCode) {
    if (adminInviteCode !== env.ADMIN_INVITE_CODE) return res.status(403).json({ message: 'Invalid admin invite code' });
    role = 'admin';
  }

  const existing = await User.findOne({ username });
  // To prevent user enumeration, return a generic error for duplicate usernames.
  if (existing || password.length < 8) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 12), role });
  return res.status(201).json({ token: createToken(user._id.toString(), user.role, user.username), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res, next) => {
  const { username, password } = validateCredentials(req.body);

  const user = await User.findOne({ username }).select('+passwordHash');
  const success = user && (await bcrypt.compare(password, user.passwordHash));
  
  if (!success) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  // Attach user to request so logLogin middleware can access it
  req.user = { sub: user._id.toString(), role: user.role, username: user.username };
  res.json({ token: createToken(user._id.toString(), user.role, user.username), user: publicUser(user) });
  return next();
});
