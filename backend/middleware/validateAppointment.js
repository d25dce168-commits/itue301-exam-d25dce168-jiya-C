const mongoose = require('mongoose');

const midnightUTC = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
};

module.exports = {
  midnightUTC,
  validateBooking(req, res, next) {
    const { doctorId, date, slot } = req.body;
    if (!mongoose.isValidObjectId(doctorId)) {
      return res.status(400).json({ message: 'A valid doctorId is required' });
    }
    const normalizedDate = midnightUTC(date);
    if (!normalizedDate) return res.status(400).json({ message: 'Date must use YYYY-MM-DD' });
    if (normalizedDate < new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z')) {
      return res.status(400).json({ message: 'Date cannot be in the past' });
    }
    req.bookingDate = normalizedDate;
    req.body.slot = slot;
    next();
  }
};
