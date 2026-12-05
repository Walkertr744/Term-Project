import express from 'express';
import { login , logout } from '../controllers/authController.js';
import { requireLogin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);

router.get('/me', requireLogin, (req, res) => {

    res.json({
        employeeNumber: req.user.employee_number,
        name: req.user.name,
        role: req.user.role,
        canAddJobs: req.user.can_add_jobs,
        canAddEmployees: req.user.can_add_employees
    });

});


export default router;