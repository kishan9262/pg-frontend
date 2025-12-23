// Utility script to generate password hash for admin123
// Run this in Node.js environment

const CryptoJS = require('crypto-js');

const ENCRYPTION_KEY = 'your-secret-encryption-key-change-this-in-production';
const password = 'admin123';

const hash = CryptoJS.AES.encrypt(password, ENCRYPTION_KEY).toString();

console.log('Password Hash for admin123:');
console.log(hash);
