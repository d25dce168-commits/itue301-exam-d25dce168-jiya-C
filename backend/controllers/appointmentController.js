const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { midnightUTC } = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

exports.createAppointment = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    if (!doctor.available) return res.status(409).json({ message: 'Doctor is unavailable' });
    if (!doctor.slots.includes(req.body.slot)) return res.status(400).json({ message: 'Invalid appointment slot' });
    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctor._id,
      date: req.bookingDate,
      slot: req.body.slot,
      reason: req.body.reason
    });
    await appointment.populate([
      { path: 'doctor', select: 'name specialization available' },
      { path: 'patient', select: 'name email' }
    ]);
    appointmentEvents.emit('appointment.created', appointment);
    res.status(201).json(appointment);
  } catch (error) { next(error); }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const filter = { patient: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    const appointments = await Appointment.find(filter)
      .populate('doctor', 'name specialization available')
      .populate('patient', 'name email')
      .sort({ date: 1, slot: 1 });
    res.json(appointments);
  } catch (error) { next(error); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid appointment id' });
    const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.user._id });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found or not owned by you' });
    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(409).json({ message: `Cannot cancel a ${appointment.status} appointment` });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    res.json(await appointment.populate('doctor', 'name specialization available'));
  } catch (error) { next(error); }
};

exports.doctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    const filter = { doctor: doctor._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) {
      const date = midnightUTC(req.query.date);
      if (!date) return res.status(400).json({ message: 'Date must use YYYY-MM-DD' });
      filter.date = date;
    }
    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization available')
      .sort({ date: 1, slot: 1 });
    res.json(appointments);
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid appointment id' });
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found or not assigned to you' });
    const allowed = { pending: 'confirmed', confirmed: 'completed' };
    const nextStatus = allowed[appointment.status];
    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(409).json({ message: `Status must advance to ${nextStatus || 'no further status'}` });
    }
    appointment.status = nextStatus;
    await appointment.save();
    res.json(await appointment.populate('patient', 'name email'));
  } catch (error) { next(error); }
};
