import { Router } from 'express';
import * as bookingController from '../controllers/bookings.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { createBookingSchema } from '../validators/bookings.js';

const router = Router();

router.use(authenticate);

router.post('/', validate({ body: createBookingSchema }), bookingController.createBooking);
router.get('/', bookingController.listBookings);
router.get('/:id', validate({ params: idParamSchema }), bookingController.getBooking);
router.patch('/:id/cancel', validate({ params: idParamSchema }), bookingController.cancelBooking);

export default router;
