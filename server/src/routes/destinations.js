import { Router } from 'express';
import * as catalogController from '../controllers/catalog.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { listDestinationsQuerySchema } from '../validators/catalog.js';

const router = Router();

router.get('/', validate({ query: listDestinationsQuerySchema }), catalogController.listDestinations);
router.get('/:id', validate({ params: idParamSchema }), catalogController.getDestination);

export default router;
