require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const logger = require('./utils/logger');

const app = express();

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'auth-service'
  });
});

app.use('/api/auth', require('./routes/authRoutes'));

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    app.listen(3001, () => logger.info('auth-service running on port 3001'));

  } catch (error) {
    logger.error('Failed to start auth-service', { err: error.message });
    process.exit(1);
  }
}

start();