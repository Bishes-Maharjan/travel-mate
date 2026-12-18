import { Router } from 'express';
import * as preferenceController from '../controllers/preferences.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { preferenceSchema } from '../validators/preferences.js';

const router = Router();

router.use(authenticate);
router.get('/', preferenceController.getPreferences);
router.put('/', validate({ body: preferenceSchema }), preferenceController.updatePreferences);

export default router;
