import pool from './database.js';

// Find an employee using their employee number
async function getUserByEmployeeNumber(employeeNumber) {

    const result = await pool.query(
        'SELECT * FROM users WHERE employee_number = $1',
        [employeeNumber]
    );

    return result.rows[0];
}

export { getUserByEmployeeNumber };
