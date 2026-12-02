
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Hash a password before saving it to Neon
async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');

    const derivedKey = await scryptAsync(password, salt, 64);

    return `${salt}:${derivedKey.toString('hex')}`;
}

// Check a login password against the stored hash
async function verifyPassword(password, storedHash) {
    try {
        const [salt, key] = storedHash.split(':');

        if (!salt || !key) {
            return false;
        }

        const storedKey = Buffer.from(key, 'hex');

        if (storedKey.length !== 64) {
            return false;
        }

        const derivedKey = await scryptAsync(password, salt, 64);

        return timingSafeEqual(storedKey, derivedKey);
    } catch (error) {
        return false;
    }
}

export { hashPassword, verifyPassword };
