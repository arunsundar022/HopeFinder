const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: {
    type: String,
    enum: ['patient', 'admin'],
    default: 'patient'
  },
  isActive: Boolean
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);