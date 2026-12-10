const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const { BCRYPT_ROUNDS } = require("../config/config");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['user', 'admin'];

const validatePassword = (password) =>
    typeof password === 'string' && password.length >= 8 && password.length <= 72;

const getAll = async (req, res) => {
    try {
        const users = await userModel.getAll();
        return res.status(200).json(users);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to retrieve users" });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await userModel.getUserById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json(user);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to retrieve user" });
    }
};

const createUser = async (req, res) => {
    const { username, email, password } = req.body || {};

    if (typeof username !== 'string' || !username.trim()) {
        return res.status(400).json({ message: 'Nome é obrigatório.' });
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ message: 'E-mail inválido.' });
    }
    if (!validatePassword(password)) {
        return res.status(400).json({ message: 'A senha deve ter entre 8 e 72 caracteres.' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        // O papel é sempre "user" no cadastro; não é aceito do corpo da requisição
        const createdUser = await userModel.createUser({ username: username.trim(), email, passwordHash });
        return res.status(201).json(createdUser);
    } catch (error) {
        if (error.message === 'Email já cadastrado.') {
            return res.status(409).json({ message: error.message });
        }
        console.error(error);
        return res.status(500).json({ error: "Failed to create user" });
    }
};

const updateUser = async (req, res) => {
    const { username, email, password, role } = req.body || {};
    const changes = {};

    if (username !== undefined) {
        if (typeof username !== 'string' || !username.trim()) {
            return res.status(400).json({ message: 'Nome inválido.' });
        }
        changes.username = username.trim();
    }
    if (email !== undefined) {
        if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
            return res.status(400).json({ message: 'E-mail inválido.' });
        }
        changes.email = email;
    }
    if (password !== undefined) {
        if (!validatePassword(password)) {
            return res.status(400).json({ message: 'A senha deve ter entre 8 e 72 caracteres.' });
        }
        changes.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    }
    if (role !== undefined) {
        // Só administradores podem alterar papéis
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Apenas administradores podem alterar o papel.' });
        }
        if (!ROLES.includes(role)) {
            return res.status(400).json({ message: 'Papel inválido.' });
        }
        changes.role = role;
    }

    try {
        const updatedUser = await userModel.updateUser(req.params.id, changes);
        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json(updatedUser);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to update user" });
    }
};

const deleteUser = async (req, res) => {
    try {
        const result = await userModel.deleteUser(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to delete user" });
    }
};

module.exports = {
    getAll,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
};
