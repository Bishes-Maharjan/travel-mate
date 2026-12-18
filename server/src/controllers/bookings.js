import { asyncHandler } from '../utils/asyncHandler.js';
import * as bookingService from '../services/booking.js';

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user.id, req.body);
  res.status(201).json({ booking });
});

export const listBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listUserBookings(req.user.id);
  res.json({ bookings });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getUserBookingById(req.user.id, req.params.id);
  res.json({ booking });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user);
  res.json({ booking });
});
