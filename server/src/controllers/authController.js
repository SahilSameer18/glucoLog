// Handles register, login, logout, and current-user endpoints.
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { env } from '../config/env.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  maxAge: COOKIE_MAX_AGE_MS,
};

// Create a signed JWT and save it in an httpOnly cookie.
function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions);
}

export async function register(req, res, next) {
  const { name, email, password } = registerSchema.parse(req.body);

  // Hash the password before storing it.
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true },
    });

    setAuthCookie(res, user.id);
    return res.status(201).json({ user });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(err);
  }
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });

  // Return one generic error so we don't reveal if the email exists.
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  setAuthCookie(res, user.id);
  return res.json({
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: cookieOptions.httpOnly,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
  });
  return res.json({ message: 'Logged out.' });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }

  return res.json({ user });
}
