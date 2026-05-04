require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const logger = require('./utils/logger');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'admin-service'
  });
});

app.use(require('./routes/adminRoutes'));

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    app.listen(3009, () => logger.info('admin-service running on port 3009'));

  } catch (error) {
    logger.error('Failed to start admin-service', { err: error.message });
    process.exit(1);
  }
}

start();