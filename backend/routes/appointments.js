const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { validateBooking } = require('../middleware/validateAppointment');
const controller = require('../controllers/appointmentController');

const router = express.Router();
router.use(authGuard);
router.post('/', authorize('patient'), validateBooking, controller.createAppointment);
router.get('/my', authorize('patient'), controller.myAppointments);
router.patch('/:id/cancel', authorize('patient'), controller.cancelAppointment);
router.get('/doctor', authorize('doctor'), controller.doctorAppointments);
router.patch('/:id/status', authorize('doctor'), controller.updateStatus);

module.exports = router;
