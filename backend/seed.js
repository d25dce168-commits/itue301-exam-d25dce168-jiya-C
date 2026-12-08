require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const run = async () => {
  await connectDB();
  await Promise.all([Appointment.deleteMany(), Doctor.deleteMany(), User.deleteMany()]);

  const doctorSeed = [
    ['Dr. Maya Shah', 'Cardiology'],
    ['Dr. Arjun Mehta', 'Dermatology'],
    ['Dr. Nisha Patel', 'Pediatrics']
  ];
  for (let i = 0; i < doctorSeed.length; i++) {
    const [name, specialization] = doctorSeed[i];
    const user = await User.create({
      name,
      email: `doctor${i + 1}@medislot.local`,
      password: await bcrypt.hash('Doctor123!', 12),
      role: 'doctor'
    });
    await Doctor.create({ name, specialization, user: user._id, available: i !== 2 });
  }

  await User.create({
    name: 'Demo Patient',
    email: 'patient@medislot.local',
    password: await bcrypt.hash('Patient123!', 12),
    role: 'patient'
  });

  console.log('Seeded 3 doctors (1 unavailable) and 1 demo patient');
  console.log('Doctor credentials: doctor1@medislot.local / Doctor123!');
  console.log('Patient credentials: patient@medislot.local / Patient123!');
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
