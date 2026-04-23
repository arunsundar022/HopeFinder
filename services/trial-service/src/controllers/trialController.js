const serviceClient = require('../utils/serviceClient');
const ClinicalTrialsAdapter = require('../adapters/ClinicalTrialsAdapter');
const { runTOPSIS } = require('../engine/topsisEngine');
const logger = require('../utils/logger');

const adapter = new ClinicalTrialsAdapter();

// UC04-UC08 â€” Public: rank trials for authenticated user
exports.rankTrials = async (req, res) => {
  try {
    const { condition } = req.query;
    if (!condition) return res.status(400).json({ error: 'condition query param required' });

    // Fetch user profile weights + location + synonyms from profile-service
    const { data: profile } = await serviceClient.get(
      `${process.env.PROFILE_SERVICE_URL}/internal/profile/${req.user.id}`
    );

    const trials = await adapter.fetchAndNormalize({ condition });

    const patientProfile = {
      location: profile.location,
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
    logger.error('rankTrials error', { err: err.message });
    res.status(500).json({ error: 'Failed to rank trials', detail: err.message });
  }
};

// UC08 â€” Get a single trial by NCT ID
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
    res.status(500).json({ error: 'Failed to fetch trial' });
  }
};

// Internal â€” called by scan-service (UC10): rank without user context, use defaults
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
