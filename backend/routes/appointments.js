const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { validateAppointment } = require('../middleware/validateAppointment');
const controller = require('../controllers/appointmentController');

const router = express.Router();
router.post('/', authGuard, authorize('patient'), validateAppointment, controller.createAppointment);
router.get('/my', authGuard, authorize('patient'), controller.myAppointments);
router.patch('/:id/cancel', authGuard, authorize('patient'), controller.cancelAppointment);
router.patch('/:id/status', authGuard, authorize('doctor'), controller.updateStatus);

module.exports = router;
