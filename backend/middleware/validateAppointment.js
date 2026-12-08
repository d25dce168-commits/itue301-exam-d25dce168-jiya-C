const mongoose = require('mongoose');

const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const midnightUTC = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
};

module.exports = {
  ALLOWED_SLOTS,
  midnightUTC,
  validateAppointment(req, res, next) {
    const { doctorId, date, timeSlot, visitType } = req.body;
    if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success: false, message: 'A valid doctorId is required' });
    const normalizedDate = midnightUTC(date);
    if (!normalizedDate) return res.status(400).json({ success: false, message: 'Date must use YYYY-MM-DD' });
    if (normalizedDate < new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z')) return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
    if (!ALLOWED_SLOTS.includes(timeSlot)) return res.status(400).json({ success: false, message: 'Invalid time slot' });
    if (!['in-person', 'video'].includes(visitType)) return res.status(400).json({ success: false, message: 'Invalid visit type' });
    req.bookingDate = normalizedDate;
    next();
  }
};
