import prisma from '../config/prisma.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';

const itineraryInclude = {
  package: {
    select: {
      id: true,
      title: true,
      durationDays: true,
      pricePerPerson: true,
      destination: { select: { id: true, name: true, imageUrl: true } },
    },
  },
  items: {
    orderBy: [{ dayNumber: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
  },
};

export async function listUserItineraries(userId) {
  return prisma.itinerary.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: itineraryInclude,
  });
}

export async function createItinerary(userId, { packageId, title }) {
  const pkg = await prisma.package.findFirst({
    where: { id: packageId, isActive: true, destination: { isActive: true } },
  });
  if (!pkg) {
    throw notFound('Package not found or unavailable');
  }

  return prisma.itinerary.create({
    data: { userId, packageId, title },
    include: itineraryInclude,
  });
}

async function ensureItineraryOwner(userId, itineraryId) {
  const itinerary = await prisma.itinerary.findUnique({
    where: { id: itineraryId },
    include: itineraryInclude,
  });
  if (!itinerary) throw notFound('Itinerary not found');
  if (itinerary.userId !== userId) throw forbidden('You do not have access to this itinerary');
  return itinerary;
}

export async function getItineraryById(userId, itineraryId) {
  return ensureItineraryOwner(userId, itineraryId);
}

export async function deleteItinerary(userId, itineraryId) {
  await ensureItineraryOwner(userId, itineraryId);
  await prisma.itinerary.delete({ where: { id: itineraryId } });
}

export async function addItineraryItem(userId, itineraryId, data) {
  const itinerary = await ensureItineraryOwner(userId, itineraryId);
  if (data.dayNumber > itinerary.package.durationDays) {
    throw badRequest(
      `Day number must be between 1 and ${itinerary.package.durationDays}`,
      { dayNumber: `Max day for this package is ${itinerary.package.durationDays}` }
    );
  }

  const nextSort =
    data.sortOrder ??
    itinerary.items.filter((i) => i.dayNumber === data.dayNumber).length + 1;

  return prisma.itineraryItem.create({
    data: {
      itineraryId,
      dayNumber: data.dayNumber,
      title: data.title,
      notes: data.notes || null,
      sortOrder: nextSort,
    },
  });
}

export async function updateItineraryItem(userId, itineraryId, itemId, data) {
  const itinerary = await ensureItineraryOwner(userId, itineraryId);
  const existingItem = itinerary.items.find((i) => i.id === itemId);
  if (!existingItem) throw notFound('Itinerary item not found');

  if (data.dayNumber > itinerary.package.durationDays) {
    throw badRequest(
      `Day number must be between 1 and ${itinerary.package.durationDays}`,
      { dayNumber: `Max day for this package is ${itinerary.package.durationDays}` }
    );
  }

  return prisma.itineraryItem.update({
    where: { id: itemId },
    data: {
      dayNumber: data.dayNumber,
      title: data.title,
      notes: data.notes || null,
      sortOrder: data.sortOrder ?? existingItem.sortOrder,
    },
  });
}

export async function deleteItineraryItem(userId, itineraryId, itemId) {
  const itinerary = await ensureItineraryOwner(userId, itineraryId);
  const existingItem = itinerary.items.find((i) => i.id === itemId);
  if (!existingItem) throw notFound('Itinerary item not found');

  await prisma.itineraryItem.delete({ where: { id: itemId } });
}
