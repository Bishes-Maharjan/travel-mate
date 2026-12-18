import prisma from '../config/prisma.js';
import { notFound } from '../utils/errors.js';

export async function listDestinations({ q, category }) {
  const where = {
    isActive: true,
    ...(category ? { category } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { region: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  return prisma.destination.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { packages: { where: { isActive: true } } } },
    },
  });
}

export async function getDestinationById(id) {
  const destination = await prisma.destination.findFirst({
    where: { id, isActive: true },
    include: {
      packages: {
        where: { isActive: true },
        orderBy: { pricePerPerson: 'asc' },
      },
    },
  });

  if (!destination) {
    throw notFound('Destination not found');
  }
  return destination;
}

export async function listPackages({
  q,
  category,
  minPrice,
  maxPrice,
  minDays,
  maxDays,
  travelStyle,
  page = 1,
  limit = 12,
}) {
  const where = {
    isActive: true,
    destination: {
      isActive: true,
      ...(category ? { category } : {}),
    },
    ...(travelStyle ? { travelStyle } : {}),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? {
          pricePerPerson: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        }
      : {}),
    ...(minDays !== undefined || maxDays !== undefined
      ? {
          durationDays: {
            ...(minDays !== undefined ? { gte: minDays } : {}),
            ...(maxDays !== undefined ? { lte: maxDays } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { destination: { name: { contains: q, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;
  const [total, packages] = await Promise.all([
    prisma.package.count({ where }),
    prisma.package.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        destination: {
          select: { id: true, name: true, category: true, region: true, imageUrl: true },
        },
        departures: {
          where: { startDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
          take: 1,
        },
      },
    }),
  ]);

  const enriched = packages.map((pkg) => ({
    ...pkg,
    nextDeparture: pkg.departures[0]
      ? {
          ...pkg.departures[0],
          seatsLeft: pkg.departures[0].capacity - pkg.departures[0].booked,
        }
      : null,
    departures: undefined,
  }));

  return {
    packages: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPackageById(id) {
  const pkg = await prisma.package.findFirst({
    where: {
      id,
      isActive: true,
      destination: { isActive: true },
    },
    include: {
      destination: true,
      departures: {
        where: { startDate: { gte: new Date() } },
        orderBy: { startDate: 'asc' },
      },
    },
  });

  if (!pkg) {
    throw notFound('Package not found');
  }

  return {
    ...pkg,
    departures: pkg.departures.map((d) => ({
      ...d,
      seatsLeft: d.capacity - d.booked,
    })),
  };
}
