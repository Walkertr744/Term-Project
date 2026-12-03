
import { getSessionUser } from '../models/sessions.js';

async function requireLogin(req, res, next) {
    try {
        const cookies = req.headers.cookie;

        if (!cookies) {
            return res.status(401).json({
                error: 'Please log in first.'
            });
        }

        const cookieList = cookies.split(';');
        let token = null;

        for (let cookie of cookieList) {
            const parts = cookie.trim().split('=');

            if (parts[0] === 'machineflow_session') {
                token = parts[1];
                break;
            }
        }

        if (!token) {
            return res.status(401).json({
                error: 'Please log in first.'
            });
        }

        const user = await getSessionUser(token);

        if (!user) {
            return res.status(401).json({
                error: 'Your session is invalid or expired.'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error('Authentication error:', error.message);

        res.status(500).json({
            error: 'Unable to verify login.'
        });
    }
}


function requireJobPermission(req, res, next) {

    if (!req.user || req.user.can_add_jobs !== true) {
        return res.status(403).json({
            error: 'You do not have permission to add jobs.'
        });
    }

    next();
}


export { requireLogin , requireJobPermission };
