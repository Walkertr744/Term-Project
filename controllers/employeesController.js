
import { getAllEmployees , createEmployee } from '../models/users.js';
import { hashPassword } from '../utils/passwords.js';

async function getEmployees(req, res) {

    try {
        const employees = await getAllEmployees();

        res.json(employees);
    }
    catch (error) {
        console.error('Error loading employees:', error.message);

        res.status(500).json({
            error: 'Unable to load employees.'
        });
    }
}


async function addEmployee(req, res) {

    try {
        const {
            employee_number,
            name,
            password,
            role,
            can_add_jobs,
            can_add_employees
        } = req.body;

        if (!employee_number || !name || !password || !role) {
            return res.status(400).json({
                error: 'All required fields must be filled out.'
            });
        }

        if (typeof password !== 'string' || password.length < 12) {
            return res.status(400).json({
                error: 'Password must contain at least 12 characters.'
            });
        }

        if (role !== 'Employee' && role !== 'Production Manager') {
            return res.status(400).json({
                error: 'Invalid employee role.'
            });
        }

        if (typeof can_add_jobs !== 'boolean' ||
            typeof can_add_employees !== 'boolean') {
            return res.status(400).json({
                error: 'Invalid employee permissions.'
            });
        }

        if (can_add_employees && role !== 'Production Manager') {
            return res.status(400).json({
                error: 'Only Production Managers can manage employees.'
            });
        }

        const passwordHash = await hashPassword(password);

        const employee = await createEmployee({
            employee_number: String(employee_number).trim(),
            name: name.trim(),
            password_hash: passwordHash,
            role: role,
            can_add_jobs: can_add_jobs,
            can_add_employees: can_add_employees
        });

        res.status(201).json({
            message: 'Employee created successfully!',
            employee: employee
        });

    }
    catch (error) {
        console.error('Error creating employee:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'That employee number already exists.'
            });
        }

        res.status(500).json({
            error: 'Unable to create employee.'
        });
    }
}

export {getEmployees , addEmployee};
