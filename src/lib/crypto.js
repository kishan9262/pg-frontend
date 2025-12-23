import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-secret-key';

/**
 * Hash a password using AES encryption
 * @param {string} password - Plain text password
 * @returns {string} Encrypted password hash
 */
export function hashPassword(password) {
    return CryptoJS.AES.encrypt(password, ENCRYPTION_KEY).toString();
}

/**
 * Verify a password against a stored hash
 * @param {string} password - Plain text password to verify
 * @param {string} hashedPassword - Stored password hash
 * @returns {boolean} True if password matches
 */
export function verifyPassword(password, hashedPassword) {
    try {
        const bytes = CryptoJS.AES.decrypt(hashedPassword, ENCRYPTION_KEY);
        const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);
        return decryptedPassword === password;
    } catch (error) {
        return false;
    }
}
