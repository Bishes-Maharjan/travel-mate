import { Router } from 'express';
import * as catalogController from '../controllers/catalog.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { listPackagesQuerySchema } from '../validators/catalog.js';

const router = Router();

router.get('/', validate({ query: listPackagesQuerySchema }), catalogController.listPackages);
router.get('/:id', validate({ params: idParamSchema }), catalogController.getPackage);

export default router;
