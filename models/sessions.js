
import { randomBytes, createHash } from 'node:crypto';
import pool from './database.js';

// Generate a secure random session token
function generateSessionToken() {
    return randomBytes(32).toString('hex');
}

// Hash the token before storing it in Neon
function hashSessionToken(token) {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

// Save a new login session
async function createSession(userId) {
    const token = generateSessionToken();
    const hashedToken = hashSessionToken(token);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await pool.query(
        `INSERT INTO sessions
         (user_id, session_token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [userId, hashedToken, expiresAt]
    );

    return token;
}

async function getSessionUser(token) {

    const hashedToken = hashSessionToken(token);

    const result = await pool.query(
        `SELECT users.id, users.employee_number,
                users.name, users.role,
                users.can_add_jobs, users.can_add_employees
         FROM sessions
         JOIN users ON sessions.user_id = users.id
         WHERE sessions.session_token_hash = $1
         AND sessions.expires_at > NOW()`,
        [hashedToken]
    );

    return result.rows[0];
}


async function deleteSession(token) {
    const hashedToken = hashSessionToken(token);

    await pool.query(
        'DELETE FROM sessions WHERE session_token_hash = $1',
        [hashedToken]
    );
}



export { createSession, hashSessionToken , getSessionUser , deleteSession};
