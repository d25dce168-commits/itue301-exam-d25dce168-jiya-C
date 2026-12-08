const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment.created', (appointment) => {
  setImmediate(async () => {
    await Promise.resolve();
    console.log(`[Reminder] Appointment ${appointment._id} scheduled for ${appointment.date.toISOString().slice(0, 10)} at ${appointment.slot}`);
  });
});
