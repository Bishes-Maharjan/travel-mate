import { describe, expect, it } from 'vitest';
import { RECOMMENDATION_WEIGHTS } from '../src/config/weights.js';
import {
  computeBudgetFactor,
  computeDurationFactor,
  computeOverlapFactor,
  computeSeasonFactor,
  computeTravelStyleFactor,
  rankPackages,
  scorePackage,
} from '../src/services/recommendation.js';

describe('Recommendation weights & pure scoring factors', () => {
  it('weights sum to 1.0', () => {
    const sum = Object.values(RECOMMENDATION_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 5);
  });

  it('computes budget factor accurately', () => {
    expect(computeBudgetFactor(25000, 15000, 40000)).toBe(1.0);
    expect(computeBudgetFactor(10000, 15000, 40000)).toBe(0.9);
    expect(computeBudgetFactor(60000, 15000, 40000)).toBe(0.5);
    expect(computeBudgetFactor(100000, 15000, 40000)).toBe(0);
  });

  it('computes duration factor accurately', () => {
    expect(computeDurationFactor(5, 5)).toBe(1);
    expect(computeDurationFactor(4, 5)).toBe(0.8);
    expect(computeDurationFactor(10, 5)).toBe(0.5);
  });

  it('computes interest/activity overlap with 0.5 neutral when user chose none', () => {
    expect(computeOverlapFactor(['Trekking', 'Mountain Views'], [])).toBe(0.5);
    expect(
      computeOverlapFactor(['Trekking', 'Mountain Views'], ['Trekking', 'Photography'])
    ).toBe(0.5);
    expect(
      computeOverlapFactor(['Trekking', 'Mountain Views'], ['Trekking', 'Mountain Views'])
    ).toBe(1);
  });

  it('computes travel style factor for exact, adjacent, and opposite styles', () => {
    expect(computeTravelStyleFactor('STANDARD', 'STANDARD')).toBe(1.0);
    expect(computeTravelStyleFactor('BUDGET', 'STANDARD')).toBe(0.5);
    expect(computeTravelStyleFactor('STANDARD', 'LUXURY')).toBe(0.5);
    expect(computeTravelStyleFactor('BUDGET', 'LUXURY')).toBe(0);
  });

  it('computes season factor including Dec/Jan wrap-around and neutral fallback', () => {
    expect(computeSeasonFactor([10, 11], null)).toBe(0.5);
    expect(computeSeasonFactor([10, 11], 10)).toBe(1.0);
    expect(computeSeasonFactor([10, 11], 9)).toBe(0.5);
    expect(computeSeasonFactor([12], 1)).toBe(0.5);
    expect(computeSeasonFactor([1], 12)).toBe(0.5);
    expect(computeSeasonFactor([3, 4], 8)).toBe(0);
  });

  it('produces totalScore 100 and full breakdown on a perfect match', () => {
    const pkg = {
      id: 1,
      pricePerPerson: 25000,
      durationDays: 5,
      interests: ['Trekking', 'Mountain Views'],
      activities: ['Hiking'],
      travelStyle: 'STANDARD',
      seasonMonths: [10],
    };
    const pref = {
      budgetMin: 15000,
      budgetMax: 35000,
      durationDays: 5,
      interests: ['Trekking', 'Mountain Views'],
      activities: ['Hiking'],
      travelStyle: 'STANDARD',
      preferredMonth: 10,
    };

    const { totalScore, breakdown } = scorePackage(pkg, pref, { targetMonth: 10 });
    expect(totalScore).toBe(100);
    expect(breakdown).toHaveLength(6);
    expect(breakdown.reduce((acc, b) => acc + b.contribution, 0)).toBeCloseTo(100, 1);
  });
});

describe('rankPackages filtering and sorting', () => {
  const future = (days) => new Date(Date.now() + days * 86400000);
  const past = (days) => new Date(Date.now() - days * 86400000);

  const preference = {
    budgetMin: 15000,
    budgetMax: 40000,
    durationDays: 5,
    interests: ['Trekking'],
    activities: ['Hiking'],
    travelStyle: 'STANDARD',
    preferredMonth: 10,
  };

  it('discards packages with no future departures having enough seats and sorts descending', () => {
    const packages = [
      {
        id: 1,
        title: 'Sold Out Trek',
        description: 'Full',
        pricePerPerson: 25000,
        durationDays: 5,
        interests: ['Trekking'],
        activities: ['Hiking'],
        travelStyle: 'STANDARD',
        seasonMonths: [10],
        destination: { id: 1, name: 'Pokhara' },
        departures: [{ id: 10, startDate: future(10), capacity: 5, booked: 5 }],
      },
      {
        id: 2,
        title: 'Past Only Trek',
        description: 'Past',
        pricePerPerson: 25000,
        durationDays: 5,
        interests: ['Trekking'],
        activities: ['Hiking'],
        travelStyle: 'STANDARD',
        seasonMonths: [10],
        destination: { id: 1, name: 'Pokhara' },
        departures: [{ id: 11, startDate: past(5), capacity: 10, booked: 0 }],
      },
      {
        id: 3,
        title: 'Lower Match',
        description: 'Ok',
        pricePerPerson: 60000,
        durationDays: 10,
        interests: [],
        activities: [],
        travelStyle: 'LUXURY',
        seasonMonths: [4],
        destination: { id: 2, name: 'Mustang' },
        departures: [{ id: 12, startDate: future(12), capacity: 10, booked: 2 }],
      },
      {
        id: 4,
        title: 'Perfect Match',
        description: 'Best',
        pricePerPerson: 25000,
        durationDays: 5,
        interests: ['Trekking'],
        activities: ['Hiking'],
        travelStyle: 'STANDARD',
        seasonMonths: [10],
        destination: { id: 3, name: 'Annapurna' },
        departures: [{ id: 13, startDate: future(15), capacity: 8, booked: 3 }],
      },
    ];

    const ranked = rankPackages(packages, preference, { travelers: 2 });
    expect(ranked).toHaveLength(2);
    expect(ranked[0].package.id).toBe(4);
    expect(ranked[0].totalScore).toBe(100);
    expect(ranked[1].package.id).toBe(3);
  });
});
