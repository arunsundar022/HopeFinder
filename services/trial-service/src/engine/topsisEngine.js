function runTOPSIS(trials, weights, patientProfile) {
    if (!trials || !trials.length) return [];

    // Decision matrix [trial x 4 criteria]
    const matrix = trials.map((t) => [
        calculateDistanceScore(t, patientProfile),
        calculatePhaseScore(t),
        calculateSymptomScore(t, patientProfile),
        calculateStatusScore(t),
    ]);

    // Euclidean normalisation
    const normalized = normalizeMatrix(matrix);

    // Apply weights
    const w = [weights.distance, weights.phase, weights.symptomMatch, weights.status];
    const weighted = normalized.map((row) => row.map((v, j) => v * w[j]));

    // PIS / NIS
    const n = w.length;
    const PIS = Array.from({ length: n }, (_, j) => Math.max(...weighted.map((r) => r[j])));
    const NIS = Array.from({ length: n }, (_, j) => Math.min(...weighted.map((r) => r[j])));

    // Separations
    const sep = weighted.map((row) => ({
        dPlus: Math.sqrt(row.reduce((s, v, j) => s + (v - PIS[j]) ** 2, 0)),
        dMinus: Math.sqrt(row.reduce((s, v, j) => s + (v - NIS[j]) ** 2, 0)),
    }));
    // CC_i = d_minus / (d_plus + d_minus), sort descending
    return trials
        .map((trial, i) => {
            const { dPlus, dMinus } = sep[i];
            const sum = dPlus + dMinus;
            return {
                ...trial,
                matchScore: Math.round((sum === 0 ? 0 : dMinus / sum) * 10000) / 10000
            };
        })
        .sort((a, b) => b.matchScore - a.matchScore);
}

function normalizeMatrix(matrix) {
    const cols = matrix[0].length;
    const norms = Array.from({ length: cols }, (_, j) =>
        Math.sqrt(matrix.reduce((s, r) => s + r[j] ** 2, 0)));
    return matrix.map((row) => row.map((v, j) => (norms[j] === 0 ? 0 : v / norms[j])));
}
function calculatePhaseScore(t) {
    const map = { PHASE3: 1.0, PHASE4: 0.9, PHASE2: 0.75, PHASE1: 0.5, NA: 0.3 };
    return map[(t.phase || '').replace('/', '').toUpperCase()] ?? 0.3;
}
function calculateStatusScore(t) {
    if (t.status === 'RECRUITING') return 1.0;
    if (t.status === 'NOT_YET_RECRUITING') return 0.5;
    return 0.1;
}
function calculateSymptomScore(t, p) {
    const tc = (t.conditions || []).map((c) => c.toLowerCase());
    const syn = (p?.synonyms?.length ? p.synonyms : [p?.conditionCode || ''])
        .map((s) => s.toLowerCase()).filter(Boolean);
    if (!syn.length) return 0;
    return syn.filter((s) => tc.some((c) => c.includes(s))).length / syn.length;
}
function calculateDistanceScore(t, p) {
    if (!p?.location?.lat) return 0.1;
    const dists = (t.locations || []).map((loc) =>
        haversineDistance(p.location, { lat: loc.geoPoint?.lat, lng: loc.geoPoint?.lon }))
        .filter((d) => !isNaN(d) && d >= 0);
    if (!dists.length) return 0.1;
    return Math.max(0, 1 - Math.min(...dists) / 5000);
}
function haversineDistance({ lat: lat1, lng: lon1 }, { lat: lat2, lng: lon2 }) {
    if ([lat1, lon1, lat2, lon2].some((v) => v == null)) return NaN;
    const R = 6371, dLat = ((lat2 - lat1) * Math.PI) / 180, dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = {
    runTOPSIS, normalizeMatrix, calculateDistanceScore,
    calculatePhaseScore, calculateSymptomScore, calculateStatusScore, haversineDistance
};
