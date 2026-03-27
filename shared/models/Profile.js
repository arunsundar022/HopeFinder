const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    diagnosis: {
      conditionName: String,
      orphacode: String,
      subtype: String,
      synonyms: [String], // expanded by Orphanet
      confirmedDate: Date,
    },
    biometrics: {
      dateOfBirth: Date,
      biologicalSex: {
        type: String,
        enum: ['male', 'female', 'other', 'not_specified'],
      },
      weightKg: Number,
      heightCm: Number,
    },
    location: {
      city: String,
      country: String,
      lat: Number,
      lng: Number,
    },
    weights: {
      distance: { type: Number, default: 0.35, min: 0, max: 1 },
      phase: { type: Number, default: 0.3, min: 0, max: 1 },
      symptomMatch: { type: Number, default: 0.25, min: 0, max: 1 },
      status: { type: Number, default: 0.1, min: 0, max: 1 },
    },
    savedTrials: [{ type: String }], // NCT IDs
    wizardComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);

