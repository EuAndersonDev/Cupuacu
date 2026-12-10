require('dotenv').config({ quiet: true });

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error(
        'JWT_SECRET ausente ou fraco. Defina no .env um segredo com pelo menos 32 caracteres ' +
        "(ex.: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\")."
    );
}

module.exports = {
    JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
    CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim()),
    BCRYPT_ROUNDS: 12,
};
