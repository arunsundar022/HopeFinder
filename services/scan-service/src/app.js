require('dotenv').config();

const express = require('express');

require('./jobs/dailyScan');

const app = express();

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'scan-service'
  });
});

app.listen(process.env.PORT || 3008, () => {
  console.log('scan-service running on 3008');
});