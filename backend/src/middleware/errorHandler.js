export const errorHandler = (err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
};

export const notFoundHandler = (_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
};
