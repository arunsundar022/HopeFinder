const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const logger = require('../../../shared/utils/logger');
const notificationRoutes = require('./routes/notificationRoutes');
const watchlistRoutes = require('./routes/watchlistRoutes');
const { startCron } = require('./jobs/dailyScan');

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
  .then(() => {
    logger.info('Notification-service connected to MongoDB');
    startCron();
  })
  .catch((err) => logger.error('Notification-service Mongo connection error', { err }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

app.use('/api/notifications', notificationRoutes);
app.use('/api/watchlist', watchlistRoutes);

app.use((err, req, res, next) => {
  logger.error('Unhandled error in notification-service', { err });
  if (!res.headersSent) {
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
  }
});

const port = process.env.PORT || 4005;
if (require.main === module) {
  app.listen(port, () =>
    logger.info(`Notification-service listening on port ${port}`)
  );
}

module.exports = app;
