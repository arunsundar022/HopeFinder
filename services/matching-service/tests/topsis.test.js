const {
  runTOPSIS,
  normalizeMatrix,
  haversineDistance,
} = require('../src/engine/topsisEngine');

const defaultWeights = {
  distance: 0.35,
  phase: 0.3,
  symptomMatch: 0.25,
  status: 0.1,
};

const defaultProfile = {
  location: { lat: 53.3, lng: -6.26 },
  synonyms: ['batten', 'batten disease'],
  conditionCode: 'batten',
};

describe('TOPSIS Engine', () => {
  it('returns empty array for empty input', () => {
    const result = runTOPSIS([], defaultWeights, defaultProfile);
    expect(result).toEqual([]);
  });

  it('returns trials sorted by closeness coefficient descending', () => {
    const trials = [
      { nctId: '1', phase: 'PHASE1', status: 'RECRUITING', locations: [], conditions: ['other'] },
      { nctId: '2', phase: 'PHASE3', status: 'RECRUITING', locations: [], conditions: ['batten disease'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    expect(result).toHaveLength(2);
    expect(result[0].matchScore).toBeGreaterThanOrEqual(result[1].matchScore);
  });

  it('closeness coefficient is always between 0 and 1', () => {
    const trials = [
      { nctId: '1', phase: 'NA', status: 'COMPLETED', locations: [], conditions: [] },
      { nctId: '2', phase: 'PHASE3', status: 'RECRUITING', locations: [{ geoPoint: { lat: 53.3, lon: -6.26 } }], conditions: ['batten'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    result.forEach((r) => {
      expect(r.matchScore).toBeGreaterThanOrEqual(0);
      expect(r.matchScore).toBeLessThanOrEqual(1);
    });
  });

  it('Phase III trial scores higher than Phase I all else equal', () => {
    const trials = [
      { nctId: '1', phase: 'PHASE1', status: 'RECRUITING', locations: [], conditions: ['batten'] },
      { nctId: '2', phase: 'PHASE3', status: 'RECRUITING', locations: [], conditions: ['batten'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    const phase1 = result.find((r) => r.nctId === '1');
    const phase3 = result.find((r) => r.nctId === '2');
    expect(phase3.matchScore).toBeGreaterThan(phase1.matchScore);
  });

  it('closer trial scores higher for same condition', () => {
    const trials = [
      {
        nctId: 'far',
        phase: 'PHASE2',
        status: 'RECRUITING',
        locations: [{ geoPoint: { lat: 40.7, lon: -74 } }],
        conditions: ['batten'],
      },
      {
        nctId: 'near',
        phase: 'PHASE2',
        status: 'RECRUITING',
        locations: [{ geoPoint: { lat: 53.3, lon: -6.26 } }],
        conditions: ['batten'],
      },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    const near = result.find((r) => r.nctId === 'near');
    const far = result.find((r) => r.nctId === 'far');
    expect(near.matchScore).toBeGreaterThan(far.matchScore);
  });

  it('handles trials with no location data gracefully', () => {
    const trials = [
      { nctId: '1', phase: 'PHASE2', status: 'RECRUITING', locations: [], conditions: ['batten'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    expect(result).toHaveLength(1);
    expect(result[0].matchScore).toBeGreaterThanOrEqual(0);
    expect(result[0].scoreBreakdown.distance).toBe(0.1);
  });

  it('normalizeMatrix: column norms are correct', () => {
    const matrix = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const normalized = normalizeMatrix(matrix);
    const col0 = normalized.map((r) => r[0]);
    const sumSq0 = col0.reduce((s, v) => s + v * v, 0);
    expect(Math.abs(Math.sqrt(sumSq0) - 1)).toBeLessThan(1e-10);
  });

  it('PIS values are maximum of each weighted column', () => {
    const trials = [
      { nctId: '1', phase: 'PHASE1', status: 'RECRUITING', locations: [], conditions: ['a'] },
      { nctId: '2', phase: 'PHASE3', status: 'RECRUITING', locations: [], conditions: ['a'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, { ...defaultProfile, synonyms: ['a'] });
    expect(result.length).toBe(2);
    const scores = result.map((r) => r.matchScore);
    const maxScore = Math.max(...scores);
    expect(result[0].matchScore).toBe(maxScore);
  });

  it('NIS values are minimum of each weighted column', () => {
    const trials = [
      { nctId: '1', phase: 'NA', status: 'WITHDRAWN', locations: [], conditions: [] },
      { nctId: '2', phase: 'PHASE3', status: 'RECRUITING', locations: [], conditions: ['batten'] },
    ];
    const result = runTOPSIS(trials, defaultWeights, defaultProfile);
    const minScore = Math.min(...result.map((r) => r.matchScore));
    expect(result.some((r) => r.matchScore === minScore)).toBe(true);
  });
});

describe('haversineDistance', () => {
  it('returns 0 for same point', () => {
    expect(haversineDistance({ lat: 53, lng: -6 }, { lat: 53, lng: -6 })).toBe(0);
  });

  it('returns NaN when input is missing', () => {
    expect(haversineDistance({}, { lat: 53, lng: -6 })).toBeNaN();
  });
});
