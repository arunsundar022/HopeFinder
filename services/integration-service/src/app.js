const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const logger = require('../../../shared/utils/logger');
const integrationRoutes = require('./routes/integrationRoutes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/hopefinder';

mongoose
  .connect(mongoUri, { autoIndex: true })
  .then(() => logger.info('Integration-service connected to MongoDB'))
  .catch((err) => {
    logger.error('Integration-service Mongo connection error', { err });
  });

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'integration-service' });
});

app.use('/api/integrate', integrationRoutes);

// Basic error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error('Unhandled error in integration-service', { err });
  if (res.headersSent) return;
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const port = process.env.PORT || 4004;

if (require.main === module) {
  app.listen(port, () => {
    logger.info(`Integration-service listening on port ${port}`);
  });
}

module.exports = app;

