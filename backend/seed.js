require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const midnight = (offsetDays) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date;
};

const run = async () => {
  await connectDB();
  await Promise.all([Appointment.deleteMany(), Doctor.deleteMany(), User.deleteMany()]);
  await Promise.all([
    Doctor.collection.dropIndexes().catch(() => undefined),
    Appointment.collection.dropIndexes().catch(() => undefined)
  ]);
  await Promise.all([Doctor.createIndexes(), Appointment.createIndexes()]);

  const doctorAccounts = [];
  const doctorSeed = [
    ['Dr. Maya Shah', 'Cardiology', 800, true],
    ['Dr. Arjun Mehta', 'Dermatology', 600, true],
    ['Dr. Nisha Patel', 'Pediatrics', 500, false]
  ];
  const doctors = [];

  for (let i = 0; i < doctorSeed.length; i++) {
    const [name, specialization, consultationFee, isAvailable] = doctorSeed[i];
    const account = await User.create({
      name,
      email: `doctor${i + 1}@medislot.local`,
      password: await bcrypt.hash('Doctor123!', 12),
      phone: `987650000${i}`,
      role: 'doctor'
    });
    doctorAccounts.push(account);
    doctors.push(await Doctor.create({ name, specialization, consultationFee, isAvailable }));
  }

  const patient = await User.create({
    name: 'Demo Patient',
    email: 'patient@medislot.local',
    password: await bcrypt.hash('Patient123!', 12),
    phone: '9876543210',
    role: 'patient'
  });
  const patientTwo = await User.create({
    name: 'Riya Patel',
    email: 'riya@medislot.local',
    password: await bcrypt.hash('Patient123!', 12),
    phone: '9876543211',
    role: 'patient'
  });

  const dummyAppointments = [
    ['MS100001', patient._id, doctors[0]._id, midnight(0), '09:00', 'in-person', 800, 'booked'],
    ['MS100002', patient._id, doctors[1]._id, midnight(1), '10:30', 'video', 480, 'checked-in'],
    ['MS100003', patient._id, doctors[0]._id, midnight(-1), '11:00', 'in-person', 800, 'completed'],
    ['MS100004', patientTwo._id, doctors[1]._id, midnight(2), '12:30', 'video', 480, 'in-consultation'],
    ['MS100005', patientTwo._id, doctors[2]._id, midnight(-2), '09:30', 'in-person', 500, 'cancelled']
  ];

  await Appointment.insertMany(dummyAppointments.map((item) => ({
    appointmentNo: item[0],
    patientId: item[1],
    doctorId: item[2],
    date: item[3],
    timeSlot: item[4],
    visitType: item[5],
    fee: item[6],
    status: item[7]
  })));

  console.log('Seeded 3 doctors, 2 patients, and 5 sample appointments');
  console.log('Doctor login: doctor1@medislot.local / Doctor123!');
  console.log('Patient login: patient@medislot.local / Patient123!');
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
