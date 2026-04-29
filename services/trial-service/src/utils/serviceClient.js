const axios = require('axios');

const serviceClient = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  },
});

serviceClient.interceptors.request.use((config) => {
  if (process.env.SERVICE_KEY) {
    config.headers['x-service-key'] = process.env.SERVICE_KEY;
  }
  return config;
});

module.exports = serviceClient;