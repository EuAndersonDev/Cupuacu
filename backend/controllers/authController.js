const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS } = require('../config/config');

const isBcryptHash = (value) => typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);

// Hash fixo usado quando o e-mail não existe, para que a resposta demore o mesmo
// tempo e não revele quais e-mails estão cadastrados.
const DUMMY_HASH = bcrypt.hashSync('cupuacu-dummy-password', BCRYPT_ROUNDS);

const verifyPassword = async (user, password) => {
    if (!user) {
        await bcrypt.compare(password, DUMMY_HASH);
        return false;
    }

    if (isBcryptHash(user.password)) {
        return bcrypt.compare(password, user.password);
    }

    // Migração: contas antigas com senha em texto puro. Se a senha confere,
    // regrava como hash bcrypt para que o texto puro deixe de existir no banco.
    if (user.password === password) {
        const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        await userModel.updatePasswordHash(user.id, hash);
        return true;
    }
    return false;
};

const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
        return res.status(400).json({ message: 'E-mail e senha são obrigatórios' });
    }

    try {
        const user = await userModel.getUserByEmail(email);
        const valid = await verifyPassword(user, password);

        if (!valid) {
            return res.status(401).json({ message: 'Credenciais inválidas' });
        }

        const role = user.role || 'user';
        const token = jwt.sign({ role }, JWT_SECRET, {
            subject: String(user.id),
            expiresIn: JWT_EXPIRES_IN,
            algorithm: 'HS256',
        });

        return res.status(200).json({
            message: 'Login bem-sucedido',
            token,
            userId: user.id,
            userType: role,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Erro no servidor' });
    }
};

module.exports = {
    login,
};
