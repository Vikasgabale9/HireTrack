export function notFound(req, res) {
  if (req.originalUrl.startsWith('/admin')) return res.status(404).send('Page not found.');
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(err, _req, res, _next) {
  if (process.env.NODE_ENV !== 'production') console.error(err.message);
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'That email is already registered.' });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: Object.values(err.errors).map(e => e.message).join(', ') });
  if (err.name === 'MulterError') return res.status(400).json({ success: false, message: err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Invalid image upload.' });
  const status = err.status || 500;
  res.status(status).json({ success: false, message: status < 500 ? err.message : 'Internal server error.' });
}
