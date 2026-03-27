const Joi = require('joi');
const Profile = require('../models/Profile');
const logger = require('../../../../shared/utils/logger');

const WEIGHTS_EPSILON = 0.001;

const profileUpdateSchema = Joi.object({
  diagnosis: Joi.object({
    conditionName: Joi.string().allow('', null),
    orphacode: Joi.string().allow('', null),
    subtype: Joi.string().allow('', null),
    synonyms: Joi.array().items(Joi.string()),
    confirmedDate: Joi.date().allow(null),
  }).optional(),
  biometrics: Joi.object({
    dateOfBirth: Joi.date().allow(null),
    biologicalSex: Joi.string().valid('male', 'female', 'other', 'not_specified').allow('', null),
    weightKg: Joi.number().min(0).allow(null),
    heightCm: Joi.number().min(0).allow(null),
  }).optional(),
  location: Joi.object({
    city: Joi.string().allow('', null),
    country: Joi.string().allow('', null),
    lat: Joi.number().allow(null),
    lng: Joi.number().allow(null),
  }).optional(),
  wizardComplete: Joi.boolean().optional(),
}).min(1);

const weightsSchema = Joi.object({
  distance: Joi.number().min(0).max(1).required(),
  phase: Joi.number().min(0).max(1).required(),
  symptomMatch: Joi.number().min(0).max(1).required(),
  status: Joi.number().min(0).max(1).required(),
}).custom((value, helpers) => {
  const sum = value.distance + value.phase + value.symptomMatch + value.status;
  if (Math.abs(sum - 1) > WEIGHTS_EPSILON) {
    return helpers.error('any.invalid');
  }
  return value;
}, 'weights must sum to 1.0');

async function getProfile(req, res, next) {
  try {
    let profile = await Profile.findOne({ userId: req.user.id }).lean();
    if (!profile) {
      profile = await Profile.create({
        userId: req.user.id,
        weights: { distance: 0.35, phase: 0.3, symptomMatch: 0.25, status: 0.1 },
      });
      profile = profile.toObject();
    }
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { error, value } = profileUpdateSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: 'Validation failed', details: error.details.map(d => d.message) });
    }
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: value },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

async function updateWeights(req, res, next) {
  try {
    const { error, value } = weightsSchema.validate(req.body);
    if (error) {
      if (error.details[0].type === 'any.invalid') {
        return res.status(400).json({ error: 'Weights must sum to 1.0' });
      }
      return res.status(400).json({ error: 'Validation failed', details: error.details.map(d => d.message) });
    }
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { weights: value } },
      { new: true, upsert: true }
    ).lean();
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

async function getSavedTrials(req, res, next) {
  try {
    const profile = await Profile.findOne({ userId: req.user.id }).select('savedTrials').lean();
    res.json({ savedTrials: profile?.savedTrials || [] });
  } catch (err) {
    next(err);
  }
}

async function saveTrial(req, res, next) {
  try {
    const { nctId } = req.params;
    if (!nctId) return res.status(400).json({ error: 'nctId required' });
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { savedTrials: nctId } },
      { new: true, upsert: true }
    ).lean();
    res.json({ savedTrials: profile.savedTrials });
  } catch (err) {
    next(err);
  }
}

async function unsaveTrial(req, res, next) {
  try {
    const { nctId } = req.params;
    if (!nctId) return res.status(400).json({ error: 'nctId required' });
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { savedTrials: nctId } },
      { new: true }
    ).lean();
    res.json({ savedTrials: profile?.savedTrials || [] });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  updateWeights,
  getSavedTrials,
  saveTrial,
  unsaveTrial,
};
