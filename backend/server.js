require('dotenv').config();
require('./listeners/reminderListener');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors'));
app.use('/api/v1/appointments', require('./routes/appointments'));

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`MediSlot API listening on port ${port}`));
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});

module.exports = app;
