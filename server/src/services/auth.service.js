import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const publicUser = user => ({ id: user.id, name: user.name, email: user.email, profilePhotoUrl: user.profilePhotoUrl || '' });

function createToken(user) {
  return jwt.sign({ id: user.id, tokenVersion: user.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.toLowerCase();
  if (normalizedEmail === 'admin@hiretrack.com') {
    const error = new Error('This email is reserved for administrator access.');
    error.status = 403;
    throw error;
  }
  if (await User.exists({ email: normalizedEmail })) {
    const error = new Error('An account with this email already exists.');
    error.status = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12)
  });

  return { token: createToken(user), user: publicUser(user) };
}

export async function loginUser({ email, password }) {
  if (email.toLowerCase() === 'admin@hiretrack.com') { const error = new Error('Email or password is incorrect.'); error.status = 401; throw error; }
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await bcrypt.compare(password, user.password))) {
    const error = new Error('Email or password is incorrect.');
    error.status = 401;
    throw error;
  }
  return { token: createToken(user), user: publicUser(user) };
}
