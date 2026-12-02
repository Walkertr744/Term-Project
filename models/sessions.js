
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

export { createSession, hashSessionToken };
