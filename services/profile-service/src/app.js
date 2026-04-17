require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'profile-service'
  });
});

app.use(require('./routes/profileRoutes'));

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    app.listen(3002, () => {
      console.log('profile-service running on 3002');
    });

  } catch (error) {
    console.log(error);
  }
}

start();