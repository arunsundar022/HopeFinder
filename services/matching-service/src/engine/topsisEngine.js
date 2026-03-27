/**
 * TOPSIS — Technique for Order of Preference by Similarity to Ideal Solution
 * Reference: Behzadpoor et al. (2023), Journal of Biomedical Informatics
 *
 * @param {Array} trials - Array of StandardTrial objects (or plain objects)
 * @param {Object} weights - { distance, phase, symptomMatch, status }
 * @param {Object} patientProfile - { location: { lat, lng }, synonyms, conditionCode }
 * @returns {Array} trials sorted by closeness coefficient (descending)
 */
function runTOPSIS(trials, weights, patientProfile) {
  if (!trials.length) return [];

  const matrix = trials.map((trial) => [
    calculateDistanceScore(trial, patientProfile),
    calculatePhaseScore(trial),
    calculateSymptomScore(trial, patientProfile),
    calculateStatusScore(trial),
  ]);

  const normalized = normalizeMatrix(matrix);
  const weightArray = [
    weights.distance ?? 0.35,
    weights.phase ?? 0.3,
    weights.symptomMatch ?? 0.25,
    weights.status ?? 0.1,
  ];
  const weighted = normalized.map((row) =>
    row.map((val, j) => val * weightArray[j])
  );

  const numCriteria = weightArray.length;
  const PIS = Array.from({ length: numCriteria }, (_, j) =>
    Math.max(...weighted.map((r) => r[j]))
  );
  const NIS = Array.from({ length: numCriteria }, (_, j) =>
    Math.min(...weighted.map((r) => r[j]))
  );

  const separations = weighted.map((row) => {
    const dPlus = Math.sqrt(
      row.reduce((sum, v, j) => sum + Math.pow(v - PIS[j], 2), 0)
    );
    const dMinus = Math.sqrt(
      row.reduce((sum, v, j) => sum + Math.pow(v - NIS[j], 2), 0)
    );
    return { dPlus, dMinus };
  });

  const results = trials.map((trial, i) => {
    const { dPlus, dMinus } = separations[i];
    const closenessCoefficient = dMinus / (dPlus + dMinus) || 0;
    const plain =
      typeof trial.toObject === 'function' ? trial.toObject() : { ...trial };
    return {
      ...plain,
      matchScore: Math.round(closenessCoefficient * 10000) / 10000,
      scoreBreakdown: {
        distance: normalized[i][0],
        phase: normalized[i][1],
        symptomMatch: normalized[i][2],
        status: normalized[i][3],
      },
    };
  });

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

function normalizeMatrix(matrix) {
  const numCriteria = matrix[0].length;
  const columnNorms = Array.from({ length: numCriteria }, (_, j) =>
    Math.sqrt(matrix.reduce((sum, row) => sum + Math.pow(row[j], 2), 0))
  );
  return matrix.map((row) =>
    row.map((val, j) => (columnNorms[j] === 0 ? 0 : val / columnNorms[j]))
  );
}

function calculateDistanceScore(trial, profile) {
  const loc = profile?.location;
  if (!loc || (loc.lat == null && loc.lng == null)) {
    return 0.1;
  }
  const distances = (trial.locations || [])
    .map((l) =>
      haversineDistance(loc, {
        lat: l.geoPoint?.lat ?? l.lat,
        lng: l.geoPoint?.lon ?? l.geoPoint?.lng ?? l.lng,
      })
    )
    .filter((d) => !isNaN(d));
  if (!distances.length) return 0.1;
  const minDist = Math.min(...distances);
  return Math.max(0, 1 - minDist / 5000);
}

function calculatePhaseScore(trial) {
  const phaseMap = {
    PHASE3: 1.0,
    PHASE2: 0.75,
    PHASE1: 0.5,
    PHASE4: 0.9,
    NA: 0.3,
  };
  const key = (trial.phase || 'NA').replace('/', '').toUpperCase();
  return phaseMap[key] ?? 0.3;
}

function calculateSymptomScore(trial, profile) {
  const trialConditions = (trial.conditions || []).map((c) =>
    typeof c === 'string' ? c.toLowerCase() : (c.name || c).toLowerCase()
  );
  const profileSynonyms = (
    profile?.synonyms ||
    (profile?.conditionCode ? [profile.conditionCode] : [])
  ).map((s) => (typeof s === 'string' ? s : s).toLowerCase());
  if (!profileSynonyms.length) return 0.5;
  const matches = profileSynonyms.filter((s) =>
    trialConditions.some((c) => c.includes(s) || s.includes(c))
  );
  return matches.length / Math.max(profileSynonyms.length, 1);
}

function calculateStatusScore(trial) {
  const s = (trial.status || '').toUpperCase();
  return s === 'RECRUITING' ? 1.0 : s === 'NOT_YET_RECRUITING' ? 0.5 : 0.1;
}

function haversineDistance(
  { lat: lat1, lng: lon1 },
  { lat: lat2, lng: lon2 }
) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null)
    return NaN;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = { runTOPSIS, normalizeMatrix, haversineDistance };
