import express from 'express';
import { getJobs , createJob , editJob , removeJob , getDashboardStats} from '../controllers/jobController.js';
import { requireJobPermission } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', getDashboardStats);

// Retrieve production jobs
router.get('/', getJobs);

// Create a production job
router.post('/', requireJobPermission, createJob);

// Update a production job
router.put('/:id', requireJobPermission ,editJob);

//Delete a production job
router.delete('/:id',requireJobPermission, removeJob)

export default router;