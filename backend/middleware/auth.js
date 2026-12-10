const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');

// Exige um token JWT válido no header "Authorization: Bearer <token>".
// O id e o papel do usuário vêm do token assinado, nunca do corpo da requisição.
const authenticate = (req, res, next) => {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Autenticação necessária' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
        req.user = { id: Number(payload.sub), role: payload.role };
        return next();
    } catch {
        return res.status(401).json({ message: 'Token inválido ou expirado' });
    }
};

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Acesso restrito a administradores' });
    }
    return next();
};

// Permite acesso ao próprio recurso (:id / :userId) ou a um administrador.
const requireSelfOrAdmin = (param = 'id') => (req, res, next) => {
    if (req.user?.role === 'admin' || Number(req.params[param]) === req.user?.id) {
        return next();
    }
    return res.status(403).json({ message: 'Acesso negado' });
};

module.exports = { authenticate, requireAdmin, requireSelfOrAdmin };
