const NodeCache = require('node-cache');
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { midnightUTC } = require('../middleware/validateAppointment');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

exports.listDoctors = async (req, res, next) => {
  try {
    const key = 'doctors:all';
    const cached = cache.get(key);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json(cached); }
    const doctors = await Doctor.find().populate('user', 'name email').sort({ name: 1 }).lean();
    cache.set(key, doctors);
    res.set('X-Cache', 'MISS');
    res.json(doctors);
  } catch (error) { next(error); }
};

exports.getDoctor = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid doctor id' });
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (error) { next(error); }
};

exports.getSlots = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid doctor id' });
    const date = midnightUTC(req.query.date);
    if (!date) return res.status(400).json({ message: 'Date must use YYYY-MM-DD' });
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    if (!doctor.available) {
      res.set('X-Cache', 'MISS');
      return res.json({ doctorId: doctor._id, date: req.query.date, slots: [], available: false });
    }
    const key = `slots:${doctor._id}:${req.query.date}`;
    const cached = cache.get(key);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json(cached); }
    const booked = await Appointment.find({ doctor: doctor._id, date, status: { $ne: 'cancelled' } }).distinct('slot');
    const payload = {
      doctorId: doctor._id,
      date: req.query.date,
      availableSlots: doctor.slots.filter((slot) => !booked.includes(slot)),
      bookedSlots: booked,
      available: true
    };
    cache.set(key, payload);
    res.set('X-Cache', 'MISS');
    res.json(payload);
  } catch (error) { next(error); }
};
