import { asyncHandler } from '../utils/asyncHandler.js';
import * as catalogService from '../services/catalog.js';

export const listDestinations = asyncHandler(async (req, res) => {
  const destinations = await catalogService.listDestinations(req.query);
  res.json({ destinations });
});

export const getDestination = asyncHandler(async (req, res) => {
  const destination = await catalogService.getDestinationById(req.params.id);
  res.json({ destination });
});

export const listPackages = asyncHandler(async (req, res) => {
  const result = await catalogService.listPackages(req.query);
  res.json(result);
});

export const getPackage = asyncHandler(async (req, res) => {
  const pkg = await catalogService.getPackageById(req.params.id);
  res.json({ package: pkg });
});
