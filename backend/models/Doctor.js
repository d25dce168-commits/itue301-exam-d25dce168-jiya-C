const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  available: { type: Boolean, default: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  slots: { type: [String], default: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'] }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
