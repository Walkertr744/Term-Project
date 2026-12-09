
import express from 'express';
import { getEmployees , addEmployee } from '../controllers/employeesController.js';
import { requireLogin } from '../middleware/auth.js';

const router = express.Router();

function requireEmployeePermission(req, res, next) {

    if (req.user.can_add_employees !== true) {
        return res.status(403).json({
            error: 'You do not have permission to manage employees.'
        });
    }

    next();
}

router.get('/', requireLogin, requireEmployeePermission, getEmployees);
router.post('/', requireLogin, requireEmployeePermission, addEmployee);

export default router;
