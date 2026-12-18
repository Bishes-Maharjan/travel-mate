import prisma from '../config/prisma.js';

export async function getPreferences(userId) {
  return prisma.preference.findUnique({
    where: { userId },
  });
}

export async function upsertPreferences(userId, data) {
  return prisma.preference.upsert({
    where: { userId },
    create: {
      userId,
      budgetMin: data.budgetMin,
      budgetMax: data.budgetMax,
      durationDays: data.durationDays,
      interests: data.interests,
      activities: data.activities,
      travelStyle: data.travelStyle,
      preferredMonth: data.preferredMonth ?? null,
    },
    update: {
      budgetMin: data.budgetMin,
      budgetMax: data.budgetMax,
      durationDays: data.durationDays,
      interests: data.interests,
      activities: data.activities,
      travelStyle: data.travelStyle,
      preferredMonth: data.preferredMonth ?? null,
    },
  });
}
