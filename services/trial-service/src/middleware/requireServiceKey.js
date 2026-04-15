const requireServiceKey = (req, res, next) => {
  const key = req.headers['x-service-key'];

  if (!key || key !== process.env.SERVICE_KEY)
    return res.status(403).json({ error: 'Invalid service key' });

  next();
};

module.exports = { requireServiceKey };