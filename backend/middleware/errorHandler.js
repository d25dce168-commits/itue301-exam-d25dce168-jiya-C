module.exports = (error, req, res, next) => {
  console.error(error);
  if (error.code === 11000) {
    return res.status(409).json({ message: 'That doctor slot is already booked' });
  }
  res.status(error.status || 500).json({
    message: error.message || 'Internal server error'
  });
};
