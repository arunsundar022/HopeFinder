/**
 * Builds the patient profile and weight object expected by runTOPSIS.
 * Does not modify trials; just shapes profile for the engine.
 */
const { runTOPSIS } = require('./topsisEngine');

/**
 * @param {Array} trials - Raw trial objects from integration service
 * @param {Object} profile - Mongoose profile doc (or lean object) with weights, diagnosis, location
 * @returns {Array} Ranked trials with matchScore and scoreBreakdown
 */
function rankTrialsWithProfile(trials, profile) {
  const weights = profile?.weights ?? {
    distance: 0.35,
    phase: 0.3,
    symptomMatch: 0.25,
    status: 0.1,
  };
  const patientProfile = {
    location: profile?.location ?? {},
    synonyms: profile?.diagnosis?.synonyms ?? [],
    conditionCode:
      profile?.diagnosis?.conditionName ||
      profile?.diagnosis?.orphacode ||
      '',
  };
  return runTOPSIS(trials, weights, patientProfile);
}

module.exports = { rankTrialsWithProfile };
