require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const run = async () => {
  await connectDB();
  await Promise.all([Doctor.createIndexes(), Appointment.createIndexes()]);
  console.log('Database indexes ready. No demo data was inserted.');
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
