import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import prisma from '../src/config/prisma.js';
import { cancelBooking, createBooking } from '../src/services/booking.js';

describe('Booking transaction & concurrency', () => {
  let testUser;
  let testDestination;
  let testPackage;
  let testDeparture;

  beforeAll(async () => {
    testUser = await prisma.user.create({
      data: {
        name: 'Concurrency Tester',
        email: `concurrency-${Date.now()}@travelmate.test`,
        passwordHash: 'not-used-in-service-test',
        role: 'TRAVELER',
      },
    });

    testDestination = await prisma.destination.create({
      data: {
        name: `Test Dest ${Date.now()}`,
        description: 'Temporary destination for booking concurrency test',
        category: 'ADVENTURE',
        region: 'Gandaki',
        activities: ['Hiking'],
        imageUrl: 'https://example.com/test.jpg',
      },
    });

    testPackage = await prisma.package.create({
      data: {
        destinationId: testDestination.id,
        title: 'Concurrency Test Package',
        description: 'Test package for atomic seat reservation',
        pricePerPerson: 10000,
        durationDays: 3,
        inclusions: ['Guide'],
        interests: ['Trekking'],
        activities: ['Hiking'],
        travelStyle: 'STANDARD',
        seasonMonths: [10],
      },
    });

    testDeparture = await prisma.departure.create({
      data: {
        packageId: testPackage.id,
        startDate: new Date(Date.now() + 30 * 86400000),
        capacity: 3,
        booked: 0,
      },
    });
  });

  afterAll(async () => {
    if (testDeparture) {
      await prisma.booking.deleteMany({ where: { departureId: testDeparture.id } });
      await prisma.departure.deleteMany({ where: { id: testDeparture.id } });
    }
    if (testPackage) {
      await prisma.package.deleteMany({ where: { id: testPackage.id } });
    }
    if (testDestination) {
      await prisma.destination.deleteMany({ where: { id: testDestination.id } });
    }
    if (testUser) {
      await prisma.user.deleteMany({ where: { id: testUser.id } });
    }
    await prisma.$disconnect();
  });

  it('prevents overbooking under concurrent requests and restores seats on cancel', async () => {
    const attempts = Array.from({ length: 10 }, () =>
      createBooking(testUser.id, {
        departureId: testDeparture.id,
        travelers: 1,
        contactPhone: '9841000000',
        notes: 'Concurrent test',
      })
    );

    const results = await Promise.allSettled(attempts);
    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(fulfilled).toHaveLength(3);
    expect(rejected).toHaveLength(7);
    for (const r of rejected) {
      expect(r.reason.status).toBe(409);
      expect(r.reason.code).toBe('INSUFFICIENT_SEATS');
    }

    const updatedDep = await prisma.departure.findUnique({ where: { id: testDeparture.id } });
    expect(updatedDep.booked).toBe(3);

    // Cancel one booking and verify seat is restored
    const firstBooking = fulfilled[0].value;
    const cancelled = await cancelBooking(firstBooking.id, testUser);
    expect(cancelled.status).toBe('CANCELLED');

    const afterCancelDep = await prisma.departure.findUnique({ where: { id: testDeparture.id } });
    expect(afterCancelDep.booked).toBe(2);
  });
});
