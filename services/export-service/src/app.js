const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const logger = require('../../../shared/utils/logger');
const exportRoutes = require('./routes/exportRoutes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'export-service' });
});

app.use('/api/export', exportRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error('Unhandled error in export-service', { err });
  if (res.headersSent) return;
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const port = process.env.PORT || 4006;
if (require.main === module) {
  app.listen(port, () => logger.info(`Export-service listening on port ${port}`));
}

module.exports = app;

