import pool from './database.js';

// Find an employee using their employee number
async function getUserByEmployeeNumber(employeeNumber) {

    const result = await pool.query(
        'SELECT * FROM users WHERE employee_number = $1',
        [employeeNumber]
    );

    return result.rows[0];
}


async function getAllEmployees() {

    const result = await pool.query(
        `SELECT
            id,
            employee_number,
            name,
            role,
            can_add_jobs,
            can_add_employees
         FROM users
         ORDER BY employee_number ASC`
    );

    return result.rows;
}


async function createEmployee(employee) {

    const result = await pool.query(
        `INSERT INTO users (
            employee_number,
            name,
            password_hash,
            role,
            can_add_jobs,
            can_add_employees
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
            id,
            employee_number,
            name,
            role,
            can_add_jobs,
            can_add_employees`,
        [
            employee.employee_number,
            employee.name,
            employee.password_hash,
            employee.role,
            employee.can_add_jobs,
            employee.can_add_employees
        ]
    );

    return result.rows[0];
}



export { getUserByEmployeeNumber , getAllEmployees , createEmployee};
