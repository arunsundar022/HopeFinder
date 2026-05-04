require('dotenv').config();

const express = require('express');
const logger = require('./utils/logger');

require('./jobs/dailyScan');

const app = express();

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'scan-service'
  });
});

app.listen(process.env.PORT || 3008, () => logger.info('scan-service running on port 3008'));