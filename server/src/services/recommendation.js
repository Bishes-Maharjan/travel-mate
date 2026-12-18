import prisma from '../config/prisma.js';
import { RECOMMENDATION_WEIGHTS } from '../config/weights.js';
import { badRequest } from '../utils/errors.js';

const STYLE_ORDER = { BUDGET: 0, STANDARD: 1, LUXURY: 2 };

export function computeBudgetFactor(price, budgetMin, budgetMax) {
  if (price >= budgetMin && price <= budgetMax) return 1.0;
  if (price < budgetMin) return 0.9;
  if (budgetMax <= 0) return 0;
  return Math.max(0, 1 - (price - budgetMax) / budgetMax);
}

export function computeDurationFactor(pkgDays, prefDays) {
  const maxDays = Math.max(pkgDays, prefDays);
  if (maxDays <= 0) return 0;
  return Math.max(0, 1 - Math.abs(pkgDays - prefDays) / maxDays);
}

export function computeOverlapFactor(pkgItems = [], userItems = []) {
  if (!userItems || userItems.length === 0) return 0.5;
  const pkgSet = new Set(pkgItems);
  let matches = 0;
  for (const item of userItems) {
    if (pkgSet.has(item)) matches += 1;
  }
  return matches / userItems.length;
}

export function computeTravelStyleFactor(pkgStyle, prefStyle) {
  if (!prefStyle) return 0.5;
  const a = STYLE_ORDER[pkgStyle];
  const b = STYLE_ORDER[prefStyle];
  if (a === undefined || b === undefined) return 0;
  const diff = Math.abs(a - b);
  if (diff === 0) return 1.0;
  if (diff === 1) return 0.5;
  return 0;
}

function isAdjacentMonth(monthA, monthB) {
  const diff = Math.abs(monthA - monthB);
  return diff === 1 || diff === 11; // Handles Dec (12) <-> Jan (1) wrap-around
}

export function computeSeasonFactor(seasonMonths = [], targetMonth = null) {
  if (!targetMonth) return 0.5;
  if (seasonMonths.includes(targetMonth)) return 1.0;
  if (seasonMonths.some((m) => isAdjacentMonth(m, targetMonth))) return 0.5;
  return 0;
}

export function scorePackage(pkg, preference, { targetMonth = null, weights = RECOMMENDATION_WEIGHTS } = {}) {
  const factors = [
    {
      factor: 'Budget',
      value: computeBudgetFactor(pkg.pricePerPerson, preference.budgetMin, preference.budgetMax),
      weight: weights.budget,
    },
    {
      factor: 'Interest',
      value: computeOverlapFactor(pkg.interests, preference.interests),
      weight: weights.interest,
    },
    {
      factor: 'Duration',
      value: computeDurationFactor(pkg.durationDays, preference.durationDays),
      weight: weights.duration,
    },
    {
      factor: 'TravelStyle',
      value: computeTravelStyleFactor(pkg.travelStyle, preference.travelStyle),
      weight: weights.travelStyle,
    },
    {
      factor: 'Season',
      value: computeSeasonFactor(pkg.seasonMonths, targetMonth),
      weight: weights.season,
    },
    {
      factor: 'Activity',
      value: computeOverlapFactor(pkg.activities, preference.activities),
      weight: weights.activity,
    },
  ];

  const breakdown = factors.map((item) => {
    const roundedValue = Number(item.value.toFixed(4));
    const contribution = Number((item.value * item.weight * 100).toFixed(2));
    return {
      factor: item.factor,
      value: roundedValue,
      weight: item.weight,
      contribution,
    };
  });

  const rawScore = factors.reduce((sum, item) => sum + item.value * item.weight, 0);
  const totalScore = Math.round(rawScore * 100);

  return { totalScore, breakdown };
}

export function rankPackages(packages, preference, { travelers = 1, dateFrom, dateTo } = {}) {
  const now = new Date();
  const targetMonth = dateFrom
    ? dateFrom.getUTCMonth() + 1
    : preference.preferredMonth ?? null;

  const eligible = [];

  for (const pkg of packages) {
    const matchingDepartures = (pkg.departures || [])
      .filter((dep) => {
        if (dep.startDate <= now) return false;
        const seatsLeft = dep.capacity - dep.booked;
        if (seatsLeft < travelers) return false;
        if (dateFrom && dep.startDate < dateFrom) return false;
        if (dateTo && dep.startDate > dateTo) return false;
        return true;
      })
      .map((dep) => ({
        ...dep,
        seatsLeft: dep.capacity - dep.booked,
      }));

    if (matchingDepartures.length === 0) continue;

    const { totalScore, breakdown } = scorePackage(pkg, preference, { targetMonth });

    eligible.push({
      package: {
        id: pkg.id,
        title: pkg.title,
        description: pkg.description,
        pricePerPerson: pkg.pricePerPerson,
        durationDays: pkg.durationDays,
        travelStyle: pkg.travelStyle,
        interests: pkg.interests,
        activities: pkg.activities,
        seasonMonths: pkg.seasonMonths,
        destination: pkg.destination,
        nextDeparture: matchingDepartures[0],
        availableDeparturesCount: matchingDepartures.length,
      },
      totalScore,
      breakdown,
    });
  }

  eligible.sort((a, b) => b.totalScore - a.totalScore || a.package.pricePerPerson - b.package.pricePerPerson);
  return eligible.slice(0, 10);
}

export async function getRecommendationsForUser(userId, options = {}) {
  const preference = await prisma.preference.findUnique({ where: { userId } });
  if (!preference) {
    throw badRequest(
      'Please save your travel preferences before requesting recommendations.',
      undefined,
      'PREFERENCES_REQUIRED'
    );
  }

  const packages = await prisma.package.findMany({
    where: {
      isActive: true,
      destination: { isActive: true },
    },
    include: {
      destination: {
        select: { id: true, name: true, category: true, region: true, imageUrl: true },
      },
      departures: {
        where: { startDate: { gt: new Date() } },
        orderBy: { startDate: 'asc' },
      },
    },
  });

  return {
    preference,
    recommendations: rankPackages(packages, preference, options),
  };
}
