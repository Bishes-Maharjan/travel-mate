import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { forbidden, unauthorized } from '../utils/errors.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return next(unauthorized('Missing or invalid authorization header'));
    }

    const token = header.slice(7).trim();
    if (!token) {
      return next(unauthorized('Missing authentication token'));
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    });

    if (!user || !user.isActive) {
      return next(unauthorized('Account is inactive or no longer exists'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(forbidden('You do not have permission to perform this action'));
    }
    return next();
  };
}
