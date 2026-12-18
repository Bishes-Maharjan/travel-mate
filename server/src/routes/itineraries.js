import { Router } from 'express';
import * as itineraryController from '../controllers/itineraries.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema, nestedItemParamsSchema } from '../validators/common.js';
import { createItinerarySchema, itineraryItemSchema } from '../validators/itineraries.js';

const router = Router();

router.use(authenticate);

router.get('/', itineraryController.listItineraries);
router.post('/', validate({ body: createItinerarySchema }), itineraryController.createItinerary);
router.get('/:id', validate({ params: idParamSchema }), itineraryController.getItinerary);
router.delete('/:id', validate({ params: idParamSchema }), itineraryController.deleteItinerary);

router.post(
  '/:id/items',
  validate({ params: idParamSchema, body: itineraryItemSchema }),
  itineraryController.addItem
);
router.put(
  '/:id/items/:itemId',
  validate({ params: nestedItemParamsSchema, body: itineraryItemSchema }),
  itineraryController.updateItem
);
router.delete(
  '/:id/items/:itemId',
  validate({ params: nestedItemParamsSchema }),
  itineraryController.deleteItem
);

export default router;
