import express from 'express';
import { getJobs , createJob} from '../controllers/jobController.js';

const router = express.Router();

// Get all production jobs
router.get('/', getJobs);
router.post('/', (req, res, next) => {
    return res.status(403).json({
        error: 'Manager authorization is not configured yet.'
    });
});
export default router;