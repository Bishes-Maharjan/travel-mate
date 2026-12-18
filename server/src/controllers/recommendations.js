import { asyncHandler } from '../utils/asyncHandler.js';
import * as recommendationService from '../services/recommendation.js';

export const getRecommendations = asyncHandler(async (req, res) => {
  const result = await recommendationService.getRecommendationsForUser(req.user.id, req.body);
  res.json(result);
});
