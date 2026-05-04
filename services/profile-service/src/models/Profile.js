const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true
  },

  diagnosis: {
    conditionName: String,
    orphacode: String,
    synonyms: [String],
    confirmedDate: Date,
    notes: String,
  },

  biometrics: {
    dateOfBirth: Date,
    biologicalSex: String,
    weightKg: Number,
    heightCm: Number
  },

  location: {
    city: String,
    country: String,
    lat: Number,
    lng: Number
  },

  weights: {
    distance: { type: Number, default: 0.35 },
    phase: { type: Number, default: 0.30 },
    symptomMatch: { type: Number, default: 0.25 },
    status: { type: Number, default: 0.10 }
  },

  savedTrials: [String],
  savedTrialData: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },

  wizardComplete: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model('Profile', ProfileSchema);