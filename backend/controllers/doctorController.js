const NodeCache = require('node-cache');
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
exports.cache = cache;

exports.listDoctors = async (req, res, next) => {
  try {
    const key = 'doctors:all';
    const cached = cache.get(key);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(key, doctors);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, doctors });
  } catch (error) { next(error); }
};

exports.toggleAvailability = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor id' });
    }
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    if (Object.prototype.hasOwnProperty.call(req.body, 'isAvailable')) {
      doctor.isAvailable = Boolean(req.body.isAvailable);
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }
    await doctor.save();
    cache.del('doctors:all');
    res.status(200).json({ success: true, doctor });
  } catch (error) { next(error); }
};
