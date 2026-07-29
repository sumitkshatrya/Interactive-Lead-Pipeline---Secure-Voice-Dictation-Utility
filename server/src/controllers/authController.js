import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/appError.js';
import { requireFields } from '../middleware/validators.js';
import User from '../models/User.js';

/**
 * Generate JWT token
 */
const createToken = (id, role, username) => {
  return jwt.sign(
    {
      sub: id,
      role,
      username,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
};

/**
 * Return public user data
 */
const publicUser = (user) => ({
  id: user._id.toString(),
  username: user.username,
  role: user.role,
});

/**
 * Validate username & password
 */
const validateCredentials = (body) => {
  requireFields(body, ['username', 'password']);

  if (
    typeof body.username !== 'string' ||
    typeof body.password !== 'string'
  ) {
    throw new AppError(
      'Username and password must be strings.',
      400
    );
  }

  return {
    username: body.username.trim().toLowerCase(),
    password: body.password,
  };
};

/**
 * POST /api/auth/signup
 */
export const signup = asyncHandler(async (req, res) => {
  const { username, password } = validateCredentials(req.body);
  const { adminInviteCode } = req.body;

  let role = 'user';

  // Optional admin registration
  if (adminInviteCode) {
    if (adminInviteCode !== env.ADMIN_INVITE_CODE) {
      throw new AppError('Invalid admin invite code.', 403);
    }

    role = 'admin';
  }

  const existingUser = await User.findOne({ username });

  if (existingUser) {
    throw new AppError('Username already exists.', 409);
  }

  if (password.length < 8) {
    throw new AppError(
      'Password must be at least 8 characters long.',
      400
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    username,
    passwordHash,
    role,
  });

  const token = createToken(
    user._id.toString(),
    user.role,
    user.username
  );

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: publicUser(user),
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { username, password } = validateCredentials(req.body);

  const user = await User.findOne({ username }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid username or password.', 401);
  }

  const passwordMatch = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatch) {
    throw new AppError('Invalid username or password.', 401);
  }

  const token = createToken(
    user._id.toString(),
    user.role,
    user.username
  );

  res.json({
    success: true,
    message: 'Login successful.',
    token,
    user: publicUser(user),
  });
});