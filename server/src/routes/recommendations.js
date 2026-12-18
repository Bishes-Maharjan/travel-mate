import { Router } from 'express';
import * as recommendationController from '../controllers/recommendations.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { recommendationRequestSchema } from '../validators/recommendations.js';

const router = Router();

router.post(
  '/',
  authenticate,
  validate({ body: recommendationRequestSchema }),
  recommendationController.getRecommendations
);

export default router;
