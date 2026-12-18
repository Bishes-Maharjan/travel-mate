import { asyncHandler } from '../utils/asyncHandler.js';
import * as preferenceService from '../services/preferences.js';

export const getPreferences = asyncHandler(async (req, res) => {
  const preference = await preferenceService.getPreferences(req.user.id);
  res.json({ preference });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const preference = await preferenceService.upsertPreferences(req.user.id, req.body);
  res.json({ preference });
});
