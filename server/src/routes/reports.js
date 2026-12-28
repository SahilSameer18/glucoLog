// Report routes mapping URLs and auth middleware to reportsController.
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getReport } from '../controllers/reportsController.js';

const router = Router();

// Every report route requires a logged-in user.
router.use(requireAuth);

router.get('/:type', getReport);

export default router;
