
import { getUserByEmployeeNumber } from '../models/users.js';
import { verifyPassword } from '../utils/passwords.js';
import { createSession , deleteSession} from '../models/sessions.js';

async function login(req, res) {
    try {
        const { employee_number, password } = req.body || {};

        if ((typeof employee_number !== 'string' &&
            typeof employee_number !== 'number') ||
            typeof password !== 'string' ||
            password.length === 0) {

            return res.status(400).json({
                error: 'Employee number and password are required.'
            });
        }

        const employeeNumber = String(employee_number).trim();

        if (employeeNumber.length !== 6 || isNaN(Number(employeeNumber)) || !Number.isInteger(Number(employeeNumber))) {
            return res.status(400).json({
                error: 'Employee number must contain six digits.'
            });
        }

        const user = await getUserByEmployeeNumber(employeeNumber);

        if (!user) {
            return res.status(401).json({
                error: 'Invalid employee number or password.'
            });
        }

        const passwordMatches = await verifyPassword(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid employee number or password.'
            });
        }

        const token = await createSession(user.id);

        res.cookie('machineflow_session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/'
        });

        res.status(200).json({
            message: 'Login successful!',
            user: {
                id: user.id,
                employee_number: user.employee_number,
                name: user.name,
                role: user.role,
                can_add_jobs: user.can_add_jobs,
                can_add_employees: user.can_add_employees
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        res.status(500).json({
            error: 'Unable to log in.'
        });
    }
}


async function logout(req, res) {
    try {
        const cookies = req.headers.cookie || '';
        const cookieList = cookies.split(';');

        let token = null;

        for (let cookie of cookieList) {
            const parts = cookie.trim().split('=');

            if (parts[0] === 'machineflow_session') {
                token = parts[1];
                break;
            }
        }

        if (token) {
            await deleteSession(token);
        }

        res.clearCookie('machineflow_session', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });

        res.status(200).json({
            message: 'Logged out successfully!'
        });

    } catch (error) {
        console.error('Logout error:', error.message);

        res.status(500).json({
            error: 'Unable to log out.'
        });
    }
}


export { login , logout };
