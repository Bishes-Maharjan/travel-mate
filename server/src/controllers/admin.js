import { asyncHandler } from '../utils/asyncHandler.js';
import * as adminService from '../services/admin.js';
import * as bookingService from '../services/booking.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getDashboardStats();
  res.json({ stats });
});

export const listDestinations = asyncHandler(async (_req, res) => {
  const destinations = await adminService.listAllDestinations();
  res.json({ destinations });
});

export const createDestination = asyncHandler(async (req, res) => {
  const destination = await adminService.createDestination(req.body);
  res.status(201).json({ destination });
});

export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await adminService.updateDestination(req.params.id, req.body);
  res.json({ destination });
});

export const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await adminService.softDeleteDestination(req.params.id);
  res.json({ destination });
});

export const listPackages = asyncHandler(async (_req, res) => {
  const packages = await adminService.listAllPackages();
  res.json({ packages });
});

export const createPackage = asyncHandler(async (req, res) => {
  const pkg = await adminService.createPackage(req.body);
  res.status(201).json({ package: pkg });
});

export const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await adminService.updatePackage(req.params.id, req.body);
  res.json({ package: pkg });
});

export const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await adminService.softDeletePackage(req.params.id);
  res.json({ package: pkg });
});

export const createDeparture = asyncHandler(async (req, res) => {
  const departure = await adminService.createDeparture(req.params.id, req.body);
  res.status(201).json({ departure });
});

export const updateDeparture = asyncHandler(async (req, res) => {
  const departure = await adminService.updateDeparture(
    req.params.id,
    req.params.departureId,
    req.body
  );
  res.json({ departure });
});

export const deleteDeparture = asyncHandler(async (req, res) => {
  await adminService.deleteDeparture(req.params.id, req.params.departureId);
  res.status(204).send();
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await adminService.listUsers();
  res.json({ users });
});

export const updateUserActive = asyncHandler(async (req, res) => {
  const user = await adminService.setUserActive(req.params.id, req.body.isActive, req.user.id);
  res.json({ user });
});

export const listBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listAllBookings(req.query);
  res.json({ bookings });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatusByAdmin(req.params.id, req.body.status);
  res.json({ booking });
});
