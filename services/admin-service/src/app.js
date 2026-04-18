require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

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

    app.listen(3009, () => {
      console.log('admin-service running on 3009');
    });

  } catch (error) {
    console.log(error);
  }
}

start();