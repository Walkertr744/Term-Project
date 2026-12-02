
import pool from '../models/database.js';
import { hashPassword } from '../utils/passwords.js';

async function createManager() {
    try {
        const employeeNumber = process.env.MANAGER_EMPLOYEE_NUMBER;
        const password = process.env.MANAGER_PASSWORD;

        if (!employeeNumber || !password) {
            throw new Error('Manager credentials are missing.');
        }

        if (password.length < 8) {
            throw new Error('Manager password must be at least 8 characters.');
        }

        const existing = await pool.query(
            'SELECT id FROM users WHERE employee_number = $1',
            [employeeNumber]
        );

        if (existing.rows.length > 0) {
            throw new Error('This employee number already exists.');
        }

        const passwordHash = await hashPassword(password);

        await pool.query(
            `INSERT INTO users
             (employee_number, name, password_hash, role,
              can_add_jobs, can_add_employees)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                employeeNumber,
                'Production Manager',
                passwordHash,
                'Production Manager',
                true,
                true
            ]
        );

        console.log('Manager account created successfully!');

    } catch (error) {
        console.error('Error creating manager:', error.message);
    } finally {
        await pool.end();
    }
}

createManager();
