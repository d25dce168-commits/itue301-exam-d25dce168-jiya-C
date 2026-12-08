const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const appointmentEvents = require('../events/appointmentEvents');

const statusOrder = ['booked', 'checked-in', 'in-consultation', 'completed'];

exports.createAppointment = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor not found' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' });

    const clash = await Appointment.findOne({
      doctorId: doctor._id,
      date: req.bookingDate,
      timeSlot: req.body.timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (clash) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });

    const fee = req.body.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: req.bookingDate,
      timeSlot: req.body.timeSlot,
      visitType: req.body.visitType,
      fee,
      status: 'booked'
    });

    await appointment.populate('doctorId', 'name specialization consultationFee isAvailable');
    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: req.bookingDate,
      timeSlot: req.body.timeSlot
    });
    res.status(201).json({ success: true, appointment });
  } catch (error) { next(error); }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1 });
    res.status(200).json({ success: true, appointments });
  } catch (error) { next(error); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, appointment });
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const appointment = await Appointment.findById(req.params.id).populate('doctorId');
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const doctor = await Doctor.findOne({ _id: appointment.doctorId._id || appointment.doctorId });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const bodyStatus = req.body.status;
    const currentIndex = statusOrder.indexOf(appointment.status);
    const nextStatus = statusOrder[currentIndex + 1];
    if (appointment.status === 'cancelled' || !nextStatus || bodyStatus !== nextStatus) {
      return res.status(400).json({ success: false, message: `Invalid status move. Expected ${nextStatus || 'no move'}` });
    }
    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, appointment });
  } catch (error) { next(error); }
};
