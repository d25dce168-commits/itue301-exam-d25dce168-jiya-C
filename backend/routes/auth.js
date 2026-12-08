const express = require('express');
const authGuard = require('../middleware/authGuard');
const controller = require('../controllers/authController');

const router = express.Router();
router.post('/register', controller.register);
router.post('/login', controller.login);
router.get('/me', authGuard, controller.me);

module.exports = router;
