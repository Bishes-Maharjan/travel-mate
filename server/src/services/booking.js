import prisma from '../config/prisma.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors.js';

const bookingInclude = {
  departure: {
    include: {
      package: {
        select: {
          id: true,
          title: true,
          pricePerPerson: true,
          durationDays: true,
          travelStyle: true,
          destination: { select: { id: true, name: true, region: true, imageUrl: true } },
        },
      },
    },
  },
  itinerary: { select: { id: true, title: true } },
};

export async function createBooking(userId, { departureId, travelers, contactPhone, notes, itineraryId }) {
  return prisma.$transaction(async (tx) => {
    const departure = await tx.departure.findUnique({
      where: { id: departureId },
      include: {
        package: {
          include: { destination: true },
        },
      },
    });

    if (!departure) {
      throw notFound('Departure not found');
    }
    if (departure.startDate <= new Date()) {
      throw badRequest('Cannot book a departure that has already started or passed');
    }
    if (!departure.package.isActive || !departure.package.destination.isActive) {
      throw badRequest('This package or destination is no longer available');
    }

    if (itineraryId) {
      const itinerary = await tx.itinerary.findUnique({ where: { id: itineraryId } });
      if (!itinerary || itinerary.userId !== userId) {
        throw forbidden('Selected itinerary does not belong to you');
      }
      if (itinerary.packageId !== departure.packageId) {
        throw badRequest('Selected itinerary is for a different package');
      }
    }

    const affected = await tx.$executeRaw`
      UPDATE "Departure"
      SET "booked" = "booked" + ${travelers}
      WHERE "id" = ${departureId}
        AND ("capacity" - "booked") >= ${travelers}
    `;

    if (affected === 0) {
      throw conflict('Not enough seats available for this departure', 'INSUFFICIENT_SEATS');
    }

    const totalPrice = departure.package.pricePerPerson * travelers;

    return tx.booking.create({
      data: {
        userId,
        departureId,
        itineraryId: itineraryId ?? null,
        travelers,
        totalPrice,
        status: 'PENDING',
        contactPhone,
        notes: notes || null,
      },
      include: bookingInclude,
    });
  });
}

export async function listUserBookings(userId) {
  return prisma.booking.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: bookingInclude,
  });
}

export async function getUserBookingById(userId, bookingId) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
  if (!booking) throw notFound('Booking not found');
  if (booking.userId !== userId) throw forbidden('You do not have access to this booking');
  return booking;
}

export async function cancelBooking(bookingId, actingUser) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { departure: true },
    });

    if (!booking) throw notFound('Booking not found');
    if (actingUser.role !== 'ADMIN' && booking.userId !== actingUser.id) {
      throw forbidden('You do not have permission to cancel this booking');
    }
    if (booking.status === 'CANCELLED') {
      throw badRequest('Booking is already cancelled');
    }
    if (booking.departure.startDate <= new Date()) {
      throw badRequest('Cannot cancel a booking after the departure has started');
    }

    const updated = await tx.booking.updateMany({
      where: { id: bookingId, status: { not: 'CANCELLED' } },
      data: { status: 'CANCELLED' },
    });

    if (updated.count === 0) {
      throw badRequest('Booking is already cancelled');
    }

    await tx.$executeRaw`
      UPDATE "Departure"
      SET "booked" = "booked" - ${booking.travelers}
      WHERE "id" = ${booking.departureId}
        AND "booked" >= ${booking.travelers}
    `;

    return tx.booking.findUnique({
      where: { id: bookingId },
      include: bookingInclude,
    });
  });
}

export async function listAllBookings({ status } = {}) {
  return prisma.booking.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      ...bookingInclude,
      user: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function updateBookingStatusByAdmin(bookingId, nextStatus) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { departure: true },
    });

    if (!booking) throw notFound('Booking not found');

    if (booking.status === nextStatus) {
      throw badRequest(`Booking is already ${nextStatus}`);
    }

    if (booking.status === 'CANCELLED') {
      throw badRequest('Cannot change status of a cancelled booking');
    }

    if (nextStatus === 'CANCELLED') {
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });
      await tx.$executeRaw`
        UPDATE "Departure"
        SET "booked" = "booked" - ${booking.travelers}
        WHERE "id" = ${booking.departureId}
          AND "booked" >= ${booking.travelers}
      `;
    } else {
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: nextStatus },
      });
    }

    return tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        ...bookingInclude,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  });
}
