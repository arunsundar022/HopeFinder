const axios = require('axios');

const serviceClient = axios.create({
  timeout: 10000,
  headers: {
    'x-service-key': process.env.SERVICE_KEY,
    'Content-Type': 'application/json'
  },
});

module.exports = serviceClient;