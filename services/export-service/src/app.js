require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const logger = require('./utils/logger');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' })); // larger limit â€” trial payload can be large
app.use(cookieParser());

app.get('/health', (_, res) => res.status(200).json({ status: 'ok', service: 'export-service' }));
app.use('/', require('./routes/exportRoutes'));

app.use((err, req, res, _next) => { // eslint-disable-line no-unused-vars
  logger.error('Unhandled error', { err: err.message });
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  const port = process.env.PORT || 3007;
  app.listen(port, () => logger.info(`export-service running on port ${port}`));
}

start().catch((err) => {
  logger.error('Failed to start export-service', { err: err.message });
  process.exit(1);
});

module.exports = app;
