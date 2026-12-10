const connection = require('../config/db');

// Colunas seguras para devolver na API (nunca inclui a senha)
const PUBLIC_COLUMNS = 'id, name, email, role, created_at, updated_at';

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const getAll = async () => {
    const [users] = await connection.execute(`SELECT ${PUBLIC_COLUMNS} FROM users`);
    return users;
};

const getUserById = async (id) => {
    const [users] = await connection.execute(
        `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`,
        [id]
    );
    return users[0];
};

// Uso interno (login): inclui o hash da senha
const getUserByEmail = async (email) => {
    const [users] = await connection.execute(
        "SELECT id, name, email, password, role FROM users WHERE email = ?",
        [email]
    );
    return users[0];
};

const createUser = async ({ username, email, passwordHash }) => {
    const [existing] = await connection.execute("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
        throw new Error('Email já cadastrado.');
    }

    const date = now();
    const [{ insertId }] = await connection.execute(
        "INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES (?, ?, ?, 'user', ?, ?)",
        [username, email, passwordHash, date, date]
    );
    return { id: insertId, name: username, email, role: 'user', created_at: date, updated_at: date };
};

// Atualiza apenas os campos informados. "role" só é repassado pelo controller
// quando quem faz a requisição é administrador.
const updateUser = async (id, { username, email, passwordHash, role }) => {
    const fields = [];
    const values = [];

    if (username !== undefined) { fields.push('name = ?'); values.push(username); }
    if (email !== undefined) { fields.push('email = ?'); values.push(email); }
    if (passwordHash !== undefined) { fields.push('password = ?'); values.push(passwordHash); }
    if (role !== undefined) { fields.push('role = ?'); values.push(role); }

    if (fields.length > 0) {
        fields.push('updated_at = ?');
        values.push(now(), id);
        await connection.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    }
    return getUserById(id);
};

const updatePasswordHash = async (id, passwordHash) => {
    await connection.execute(
        "UPDATE users SET password = ?, updated_at = ? WHERE id = ?",
        [passwordHash, now(), id]
    );
};

const deleteUser = async (id) => {
    const [result] = await connection.execute("DELETE FROM users WHERE id = ?", [id]);
    return result;
};

module.exports = {
    getAll,
    getUserById,
    getUserByEmail,
    createUser,
    updateUser,
    updatePasswordHash,
    deleteUser,
};
