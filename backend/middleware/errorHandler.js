module.exports = (error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'field';
    return res.status(409).json({ success: false, message: `Duplicate value for ${field}` });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ObjectId' });
  }
  res.status(error.status || 500).json({ success: false, message: error.message || 'Internal server error' });
};
