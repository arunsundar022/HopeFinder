const axios = require('axios');
const Profile = require('../../../../shared/models/Profile');
const { rankTrialsWithProfile } = require('../engine/decisionMatrix');

const integrationUrl =
  process.env.INTEGRATION_SERVICE_URL || 'http://localhost:4004';

async function getProfileForUser(userId) {
  const profile = await Profile.findOne({ userId }).lean();
  return profile;
}

async function fetchTrialsFromIntegration(condition, pageSize = 100) {
  const base = integrationUrl.replace(/\/$/, '');
  const url = `${base}/api/integrate/trials`;
  const { data } = await axios.get(url, {
    params: { condition: condition || 'disease', pageSize },
  });
  return Array.isArray(data) ? data : [];
}

async function rankTrials(req, res, next) {
  try {
    const profile = await getProfileForUser(req.user.id);
    if (!profile) {
      return res.status(404).json({
        error: 'Profile not found. Complete the profile wizard first.',
      });
    }

    const condition =
      req.query.condition ||
      profile.diagnosis?.conditionName ||
      profile.diagnosis?.orphacode ||
      'clinical trial';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    let trials = await fetchTrialsFromIntegration(condition, 200);
    const ranked = rankTrialsWithProfile(trials, profile);

    const total = ranked.length;
    const start = (page - 1) * limit;
    const pageData = ranked.slice(start, start + limit);

    res.json({
      trials: pageData,
      total,
      page,
      limit,
    });
  } catch (err) {
    if (err.response?.status) {
      return res
        .status(err.response.status)
        .json(err.response.data || { error: err.message });
    }
    next(err);
  }
}

async function getTrial(req, res, next) {
  try {
    const { nctId } = req.params;
    const profile = await getProfileForUser(req.user.id);
    if (!profile) {
      return res.status(404).json({
        error: 'Profile not found. Complete the profile wizard first.',
      });
    }

    const condition =
      profile.diagnosis?.conditionName ||
      profile.diagnosis?.orphacode ||
      'clinical trial';
    let trials = await fetchTrialsFromIntegration(condition, 200);
    const ranked = rankTrialsWithProfile(trials, profile);
    const trial = ranked.find((t) => t.nctId === nctId);

    if (!trial) {
      return res.status(404).json({ error: 'Trial not found' });
    }

    res.json(trial);
  } catch (err) {
    if (err.response?.status) {
      return res
        .status(err.response.status)
        .json(err.response.data || { error: err.message });
    }
    next(err);
  }
}

/** Internal: rank trials by condition only (synthetic profile). Used by notification-service cron. */
async function rankTrialsInternal(req, res, next) {
  try {
    const condition = req.query.condition || 'clinical trial';
    const trials = await fetchTrialsFromIntegration(condition, 200);
    const syntheticProfile = {
      location: {},
      weights: { distance: 0.35, phase: 0.3, symptomMatch: 0.25, status: 0.1 },
      diagnosis: { conditionName: condition, synonyms: [condition], orphacode: condition },
    };
    const ranked = rankTrialsWithProfile(trials, syntheticProfile);
    res.json(ranked);
  } catch (err) {
    if (err.response?.status) {
      return res.status(err.response.status).json(err.response.data || { error: err.message });
    }
    next(err);
  }
}

module.exports = { rankTrials, getTrial, rankTrialsInternal };
