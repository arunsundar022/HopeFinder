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

exports.addSavedTrial = async (req, res) => {
  try {
    const { trialId, trialData } = req.body;
    if (!trialId) return res.status(400).json({ error: 'trialId is required' });

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { savedTrials: trialId }, $set: { [`savedTrialData.${trialId}`]: trialData || {} } },
      { upsert: true, new: true }
    );
    res.json(profile);
  } catch (_err) {
    res.status(500).json({ error: 'Failed to save trial' });
  }
};

exports.removeSavedTrial = async (req, res) => {
  try {
    const { trialId } = req.params;
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { savedTrials: trialId }, $unset: { [`savedTrialData.${trialId}`]: '' } },
      { new: true }
    );
    res.json(profile);
  } catch (_err) {
    res.status(500).json({ error: 'Failed to remove trial' });
  }
};

exports.getSavedTrials = async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    const savedTrialData = profile?.savedTrialData;
    const trials = savedTrialData ? [...savedTrialData.values()] : [];
    res.json(trials);
  } catch (_err) {
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
};