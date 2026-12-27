// Reading routes mapping URLs and auth middleware to readingsController.
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
} from '../controllers/readingsController.js';

const router = Router();

// Every reading route requires a logged-in user.
router.use(requireAuth);

router.get('/', listReadings);
router.post('/', createReading);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

export default router;
