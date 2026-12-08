const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/doctorController');

const router = express.Router();
router.get('/', controller.listDoctors);
router.patch('/:id', authGuard, authorize('doctor'), controller.toggleAvailability);

module.exports = router;
