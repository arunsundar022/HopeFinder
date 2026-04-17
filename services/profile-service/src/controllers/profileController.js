const Profile = require('../models/Profile');

exports.getProfile = async (req, res) => {
  const profile = await Profile.findOne({ userId: req.user.id });
  res.json(profile);
};

exports.upsertProfile = async (req, res) => {
  const profile = await Profile.findOneAndUpdate(
    { userId: req.user.id },
    req.body,
    {
      upsert: true,
      new: true,
      runValidators: true
    }
  );

  res.json(profile);
};

exports.updateWeights = async (req, res) => {
  const { distance, phase, symptomMatch, status } = req.body;

  const sum = distance + phase + symptomMatch + status;

  if (Math.abs(sum - 1.0) > 0.01) {
    return res.status(400).json({
      error: `Weights must sum to 1.0`
    });
  }

  const profile = await Profile.findOneAndUpdate(
    { userId: req.user.id },
    {
      weights: {
        distance,
        phase,
        symptomMatch,
        status
      }
    },
    { new: true }
  );

  res.json(profile);
};

exports.getProfileById = async (req, res) => {
  const profile = await Profile.findOne({
    userId: req.params.userId
  });

  res.json(profile);
};