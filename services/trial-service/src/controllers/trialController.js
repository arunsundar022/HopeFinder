const serviceClient = require('../utils/serviceClient');
const ClinicalTrialsAdapter = require('../adapters/ClinicalTrialsAdapter');
const { runTOPSIS } = require('../engine/topsisEngine');
const logger = require('../utils/logger');

const adapter = new ClinicalTrialsAdapter();

// UC04-UC08 — Public: rank trials for authenticated user
exports.rankTrials = async (req, res) => {
  try {
    const { condition } = req.query;
    if (!condition) return res.status(400).json({ error: 'condition query param required' });

    logger.info('Ranking trials', { userId: req.user?.id, condition });

    // Fetch user profile weights + location + synonyms from profile-service
    let profile;
    try {
        const response = await serviceClient.get(
            `${process.env.PROFILE_SERVICE_URL}/internal/profile/${req.user.id}`
        );
        profile = response.data;
    } catch (pErr) {
        logger.error('Profile fetch failed', { err: pErr.message, url: `${process.env.PROFILE_SERVICE_URL}/internal/profile/${req.user.id}` });
        return res.status(500).json({ 
            error: 'Failed to fetch user profile from profile-service', 
            detail: pErr.message,
            internalUrl: `${process.env.PROFILE_SERVICE_URL}/internal/profile/${req.user.id}`
        });
    }

    if (!profile) {
      return res.status(404).json({ error: 'User profile not found. Please complete the setup.' });
    }

    let trials;
    try {
        trials = await adapter.fetchAndNormalize({ condition });
    } catch (aErr) {
        logger.error('Adapter fetch failed', { err: aErr.message });
        return res.status(500).json({ 
            error: 'Failed to fetch trials from external API', 
            detail: aErr.message 
        });
    }

    const patientProfile = {
      location: profile.location || null,
      synonyms: profile.diagnosis?.synonyms || [],
      conditionCode: profile.diagnosis?.orphacode || '',
    };

    const weights = profile.weights || {
      distance: 0.35,
      phase: 0.30,
      symptomMatch: 0.25,
      status: 0.10,
    };

    const ranked = runTOPSIS(trials, weights, patientProfile);
    res.json({ trials: ranked, total: ranked.length });
  } catch (err) {
    logger.error('rankTrials unhandled error', { err: err.message, stack: err.stack });
    res.status(500).json({ 
        error: 'Failed to rank trials', 
        detail: err.message,
        stack: err.stack 
    });
  }
};

// UC08 — Get a single trial by NCT ID
exports.getTrialById = async (req, res) => {
  try {
    const axios = require('axios');
    const { nctId } = req.params;
    const response = await axios.get(
      `${process.env.CLINICAL_TRIALS_BASE_URL}/studies/${nctId}`,
      { timeout: 10000 }
    );
    res.json(response.data);
  } catch (err) {
    logger.error('getTrialById error', { err: err.message });
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Trial not found on ClinicalTrials.gov' });
    }
    res.status(500).json({ error: 'Failed to fetch trial' });
  }
};

// Internal — called by scan-service (UC10): rank without user context, use defaults
exports.rankTrialsInternal = async (req, res) => {
  try {
    const { condition } = req.query;
    if (!condition) return res.status(400).json({ error: 'condition query param required' });

    const trials = await adapter.fetchAndNormalize({ condition });
    const defaultWeights = { distance: 0.35, phase: 0.30, symptomMatch: 0.25, status: 0.10 };
    const defaultProfile = {
      location: null,
      synonyms: [condition.toLowerCase()],
      conditionCode: '',
    };

    const ranked = runTOPSIS(trials, defaultWeights, defaultProfile);
    res.json({ trials: ranked, total: ranked.length });
  } catch (err) {
    logger.error('rankTrialsInternal error', { err: err.message });
    res.status(500).json({ error: 'Failed to rank trials' });
  }
};
