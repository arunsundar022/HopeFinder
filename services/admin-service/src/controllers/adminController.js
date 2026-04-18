const User = require('../models/User');
const fs = require('fs');
const path = require('path');

exports.listUsers = async (req, res) => {
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 });

  res.json(users);
};

exports.getLogs = (req, res) => {
  const logPath = path.join(__dirname, '../../logs/combined.log');

  if (!fs.existsSync(logPath)) {
    return res.status(404).json({
      error: 'Log file not found'
    });
  }

  const lines = fs.readFileSync(logPath, 'utf8')
    .split('\n')
    .filter(Boolean)
    .slice(-200);

  res.json({ lines });
};