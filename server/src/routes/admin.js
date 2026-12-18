import { Router } from 'express';
import * as adminController from '../controllers/admin.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../config/constants.js';
import { idParamSchema } from '../validators/common.js';
import {
  adminBookingsQuerySchema,
  adminBookingStatusSchema,
  adminDepartureSchema,
  adminDestinationSchema,
  adminPackageSchema,
  adminUserActiveSchema,
  packageDepartureParamsSchema,
} from '../validators/admin.js';

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get('/stats', adminController.getStats);

router.get('/destinations', adminController.listDestinations);
router.post('/destinations', validate({ body: adminDestinationSchema }), adminController.createDestination);
router.put(
  '/destinations/:id',
  validate({ params: idParamSchema, body: adminDestinationSchema }),
  adminController.updateDestination
);
router.delete('/destinations/:id', validate({ params: idParamSchema }), adminController.deleteDestination);

router.get('/packages', adminController.listPackages);
router.post('/packages', validate({ body: adminPackageSchema }), adminController.createPackage);
router.put(
  '/packages/:id',
  validate({ params: idParamSchema, body: adminPackageSchema }),
  adminController.updatePackage
);
router.delete('/packages/:id', validate({ params: idParamSchema }), adminController.deletePackage);

router.post(
  '/packages/:id/departures',
  validate({ params: idParamSchema, body: adminDepartureSchema }),
  adminController.createDeparture
);
router.put(
  '/packages/:id/departures/:departureId',
  validate({ params: packageDepartureParamsSchema, body: adminDepartureSchema }),
  adminController.updateDeparture
);
router.delete(
  '/packages/:id/departures/:departureId',
  validate({ params: packageDepartureParamsSchema }),
  adminController.deleteDeparture
);

router.get('/users', adminController.listUsers);
router.patch(
  '/users/:id/active',
  validate({ params: idParamSchema, body: adminUserActiveSchema }),
  adminController.updateUserActive
);

router.get(
  '/bookings',
  validate({ query: adminBookingsQuerySchema }),
  adminController.listBookings
);
router.patch(
  '/bookings/:id/status',
  validate({ params: idParamSchema, body: adminBookingStatusSchema }),
  adminController.updateBookingStatus
);

export default router;
