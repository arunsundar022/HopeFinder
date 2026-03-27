const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const logger = require('../../../shared/utils/logger');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/hopefinder';

mongoose
  .connect(mongoUri, { autoIndex: true })
  .then(() => logger.info('Auth-service connected to MongoDB'))
  .catch((err) => {
    logger.error('Auth-service Mongo connection error', { err });
  });

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service' });
});

app.use('/api/auth', authRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error('Unhandled error in auth-service', { err });
  if (res.headersSent) return;
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const port = process.env.PORT || 4001;

if (require.main === module) {
  app.listen(port, () => {
    logger.info(`Auth-service listening on port ${port}`);
  });
}

module.exports = app;

