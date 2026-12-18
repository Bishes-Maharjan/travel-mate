import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import authRoutes from './auth.js';
import preferenceRoutes from './preferences.js';
import destinationRoutes from './destinations.js';
import packageRoutes from './packages.js';
import recommendationRoutes from './recommendations.js';
import bookingRoutes from './bookings.js';
import itineraryRoutes from './itineraries.js';
import adminRoutes from './admin.js';
import { ALLOWED_ACTIVITIES, ALLOWED_INTERESTS } from '../config/constants.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
});

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'travelmate-api' });
});

router.get('/meta/options', (_req, res) => {
  res.json({
    interests: ALLOWED_INTERESTS,
    activities: ALLOWED_ACTIVITIES,
  });
});

router.use('/auth', authLimiter, authRoutes);
router.use('/preferences', preferenceRoutes);
router.use('/destinations', destinationRoutes);
router.use('/packages', packageRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/bookings', bookingRoutes);
router.use('/itineraries', itineraryRoutes);
router.use('/admin', adminRoutes);

export default router;
