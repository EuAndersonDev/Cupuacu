const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');
const userController = require('../controllers/userController');

router.post('/register', userController.createUser);
router.post('/login', login);

module.exports = router;
