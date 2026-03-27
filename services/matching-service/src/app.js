const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const logger = require('../../../shared/utils/logger');
const matchingRoutes = require('./routes/matchingRoutes');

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
  .then(() => logger.info('Matching-service connected to MongoDB'))
  .catch((err) => logger.error('Matching-service Mongo connection error', { err }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'matching-service' });
});

app.use('/api/trials', matchingRoutes);

app.use((err, req, res, next) => {
  logger.error('Unhandled error in matching-service', { err });
  if (!res.headersSent) {
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
  }
});

const port = process.env.PORT || 4003;
if (require.main === module) {
  app.listen(port, () => logger.info(`Matching-service listening on port ${port}`));
}

module.exports = app;
