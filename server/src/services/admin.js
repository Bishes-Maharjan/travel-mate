import prisma from '../config/prisma.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';

export async function getDashboardStats() {
  const [destinations, packages, users, pendingBookings, confirmedBookings, cancelledBookings] =
    await Promise.all([
      prisma.destination.count({ where: { isActive: true } }),
      prisma.package.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { status: 'CANCELLED' } }),
    ]);

  return {
    destinations,
    packages,
    users,
    bookings: {
      pending: pendingBookings,
      confirmed: confirmedBookings,
      cancelled: cancelledBookings,
      total: pendingBookings + confirmedBookings + cancelledBookings,
    },
  };
}

export async function listAllDestinations() {
  return prisma.destination.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { packages: true } } },
  });
}

export async function createDestination(data) {
  return prisma.destination.create({ data });
}

export async function updateDestination(id, data) {
  const existing = await prisma.destination.findUnique({ where: { id } });
  if (!existing) throw notFound('Destination not found');
  return prisma.destination.update({ where: { id }, data });
}

export async function softDeleteDestination(id) {
  const existing = await prisma.destination.findUnique({ where: { id } });
  if (!existing) throw notFound('Destination not found');
  return prisma.destination.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function listAllPackages() {
  const packages = await prisma.package.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      destination: { select: { id: true, name: true, isActive: true } },
      departures: { orderBy: { startDate: 'asc' } },
    },
  });

  return packages.map((pkg) => ({
    ...pkg,
    departures: pkg.departures.map((d) => ({
      ...d,
      seatsLeft: d.capacity - d.booked,
    })),
  }));
}

export async function createPackage(data) {
  const dest = await prisma.destination.findUnique({ where: { id: data.destinationId } });
  if (!dest) throw badRequest('Selected destination does not exist', { destinationId: 'Invalid destination' });

  return prisma.package.create({
    data,
    include: { destination: { select: { id: true, name: true } } },
  });
}

export async function updatePackage(id, data) {
  const existing = await prisma.package.findUnique({ where: { id } });
  if (!existing) throw notFound('Package not found');

  const dest = await prisma.destination.findUnique({ where: { id: data.destinationId } });
  if (!dest) throw badRequest('Selected destination does not exist', { destinationId: 'Invalid destination' });

  return prisma.package.update({
    where: { id },
    data,
    include: { destination: { select: { id: true, name: true } } },
  });
}

export async function softDeletePackage(id) {
  const existing = await prisma.package.findUnique({ where: { id } });
  if (!existing) throw notFound('Package not found');
  return prisma.package.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function createDeparture(packageId, data) {
  const pkg = await prisma.package.findUnique({ where: { id: packageId } });
  if (!pkg) throw notFound('Package not found');

  const departure = await prisma.departure.create({
    data: {
      packageId,
      startDate: data.startDate,
      capacity: data.capacity,
      booked: 0,
    },
  });

  return { ...departure, seatsLeft: departure.capacity - departure.booked };
}

export async function updateDeparture(packageId, departureId, data) {
  const existing = await prisma.departure.findFirst({
    where: { id: departureId, packageId },
  });
  if (!existing) throw notFound('Departure not found for this package');

  if (data.capacity < existing.booked) {
    throw badRequest(
      `Capacity cannot be lower than already booked seats (${existing.booked})`,
      { capacity: `Must be at least ${existing.booked}` }
    );
  }

  const updated = await prisma.departure.update({
    where: { id: departureId },
    data: {
      startDate: data.startDate,
      capacity: data.capacity,
    },
  });

  return { ...updated, seatsLeft: updated.capacity - updated.booked };
}

export async function deleteDeparture(packageId, departureId) {
  const existing = await prisma.departure.findFirst({
    where: { id: departureId, packageId },
    include: { _count: { select: { bookings: true } } },
  });
  if (!existing) throw notFound('Departure not found for this package');

  if (existing.booked > 0 || existing._count.bookings > 0) {
    throw conflict('Cannot delete a departure that has existing bookings');
  }

  await prisma.departure.delete({ where: { id: departureId } });
}

export async function listUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { bookings: true } },
    },
  });
}

export async function setUserActive(targetUserId, isActive, actingAdminId) {
  if (targetUserId === actingAdminId && !isActive) {
    throw badRequest('You cannot deactivate your own admin account');
  }

  const existing = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!existing) throw notFound('User not found');

  return prisma.user.update({
    where: { id: targetUserId },
    data: { isActive },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
}
