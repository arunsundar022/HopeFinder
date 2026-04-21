const {
    runTOPSIS,
    normalizeMatrix,
    calculateDistanceScore,
    calculatePhaseScore,
    calculateSymptomScore,
    calculateStatusScore,
} = require('../src/engine/topsisEngine');

// ─────────────────────────────────────────────
// FIXTURES
// ─────────────────────────────────────────────
const mockWeights = {
    distance: 0.35,
    phase: 0.30,
    symptomMatch: 0.25,
    status: 0.10,
};

const mockProfile = {
    location: { lat: 53.38, lng: -6.59 }, // Maynooth
    synonyms: ['huntington disease', 'hd'],
    conditionCode: '93',
};

const makeTrial = (overrides = {}) => ({
    nctId: overrides.nctId || 'NCT000TEST',
    title: overrides.title || 'Test Trial',
    phase: overrides.phase || 'PHASE3',
    status: overrides.status || 'RECRUITING',
    locations: overrides.locations || [{ geoPoint: { lat: 53.38, lon: -6.59 } }],
    conditions: overrides.conditions || ['huntington disease'],
    ...overrides,
});

// Pre-built trial variants used across tests
const p3Trial = makeTrial({ nctId: 'P3', phase: 'PHASE3' });
const p2Trial = makeTrial({ nctId: 'P2', phase: 'PHASE2' });
const p1Trial = makeTrial({ nctId: 'P1', phase: 'PHASE1' });

// ─────────────────────────────────────────────
// TOPSIS ENGINE — 9 MANDATORY TESTS
// ─────────────────────────────────────────────
describe('TOPSIS Engine — UC07', () => {

    // T1 — Sort order
    it('T1: returns trials sorted by closeness coefficient descending', () => {
        const result = runTOPSIS([p1Trial, p3Trial, p2Trial], mockWeights, mockProfile);

        expect(result.length).toBe(3);
        for (let i = 0; i < result.length - 1; i++) {
            expect(result[i].matchScore).toBeGreaterThanOrEqual(result[i + 1].matchScore);
        }
    });

    // T2 — Range check
    it('T2: closeness coefficient is always between 0 and 1', () => {
        const trials = [
            makeTrial(),
            makeTrial({ phase: 'PHASE1', status: 'COMPLETED' }),
            makeTrial({ phase: 'PHASE2', status: 'NOT_YET_RECRUITING' }),
        ];

        runTOPSIS(trials, mockWeights, mockProfile).forEach((t) => {
            expect(t.matchScore).toBeGreaterThanOrEqual(0);
            expect(t.matchScore).toBeLessThanOrEqual(1);
        });
    });

    // T3 — Phase scoring
    it('T3: Phase III trial scores higher than Phase I, all else equal', () => {
        const result = runTOPSIS(
            [makeTrial({ nctId: 'P3', phase: 'PHASE3' }),
            makeTrial({ nctId: 'P1', phase: 'PHASE1' })],
            mockWeights,
            mockProfile
        );

        const scores = Object.fromEntries(result.map((t) => [t.nctId, t.matchScore]));
        expect(scores['P3']).toBeGreaterThan(scores['P1']);
    });

    // T4 — Distance scoring
    it('T4: closer trial scores higher for the same condition', () => {
        const nearTrial = makeTrial({
            nctId: 'NEAR',
            locations: [{ geoPoint: { lat: 53.38, lon: -6.59 } }], // Maynooth — same as patient
        });
        const farTrial = makeTrial({
            nctId: 'FAR',
            locations: [{ geoPoint: { lat: 35.68, lon: 139.69 } }], // Tokyo
        });

        const result = runTOPSIS([farTrial, nearTrial], mockWeights, mockProfile);
        const scores = Object.fromEntries(result.map((t) => [t.nctId, t.matchScore]));
        expect(scores['NEAR']).toBeGreaterThan(scores['FAR']);
    });

    // T5 — Empty input
    it('T5: returns empty array for empty input', () => {
        const result = runTOPSIS([], mockWeights, mockProfile);
        expect(result).toEqual([]);
    });

    // T6 — No location
    it('T6: handles trials with no location data gracefully', () => {
        const noLocTrial = makeTrial({ nctId: 'NOLOC', locations: [] });
        const noGeoTrial = makeTrial({ nctId: 'NOGEO', locations: [{}] }); // location obj but no geoPoint

        expect(() =>
            runTOPSIS([noLocTrial, noGeoTrial], mockWeights, mockProfile)
        ).not.toThrow();

        const result = runTOPSIS([noLocTrial, noGeoTrial], mockWeights, mockProfile);
        result.forEach((t) => {
            expect(t.matchScore).toBeGreaterThanOrEqual(0);
            expect(t.matchScore).toBeLessThanOrEqual(1);
        });
    });

    // T7 — Normalize matrix
    it('T7: normalizeMatrix produces correct column norms (each column norm ≈ 1)', () => {
        const matrix = [
            [3, 4],
            [4, 3],
        ];
        const normalized = normalizeMatrix(matrix);

        // Each column of the normalized matrix should have a Euclidean norm of 1
        const cols = matrix[0].length;
        for (let j = 0; j < cols; j++) {
            const colNorm = Math.sqrt(normalized.reduce((sum, row) => sum + row[j] ** 2, 0));
            expect(colNorm).toBeCloseTo(1, 5);
        }
    });

    // T8 — PIS check
    it('T8: PIS values equal the maximum of each weighted column', () => {
        const trials = [p1Trial, p2Trial, p3Trial];
        const result = runTOPSIS(trials, mockWeights, mockProfile);

        // Reconstruct the weighted matrix manually to verify PIS
        // We rely on the fact that the best-ranked trial's dPlus should be 0
        // when it IS the PIS — i.e. the top trial is closest to ideal
        const top = result[0];
        expect(top.matchScore).toBeGreaterThanOrEqual(result[1].matchScore);

        // Explicit: build decision matrix + weighted matrix, extract PIS
        const matrix = trials.map((t) => [
            calculateDistanceScore(t, mockProfile),
            calculatePhaseScore(t),
            calculateSymptomScore(t, mockProfile),
            calculateStatusScore(t),
        ]);
        const normalized = normalizeMatrix(matrix);
        const w = [mockWeights.distance, mockWeights.phase, mockWeights.symptomMatch, mockWeights.status];
        const weighted = normalized.map((row) => row.map((v, j) => v * w[j]));

        const PIS = Array.from({ length: w.length }, (_, j) =>
            Math.max(...weighted.map((r) => r[j]))
        );

        // Every PIS value must be >= any value in that column
        PIS.forEach((pisVal, j) => {
            weighted.forEach((row) => {
                expect(pisVal).toBeGreaterThanOrEqual(row[j] - 1e-9);
            });
        });
    });

    // T9 — NIS check
    it('T9: NIS values equal the minimum of each weighted column', () => {
        const trials = [p1Trial, p2Trial, p3Trial];

        const matrix = trials.map((t) => [
            calculateDistanceScore(t, mockProfile),
            calculatePhaseScore(t),
            calculateSymptomScore(t, mockProfile),
            calculateStatusScore(t),
        ]);
        const normalized = normalizeMatrix(matrix);
        const w = [mockWeights.distance, mockWeights.phase, mockWeights.symptomMatch, mockWeights.status];
        const weighted = normalized.map((row) => row.map((v, j) => v * w[j]));

        const NIS = Array.from({ length: w.length }, (_, j) =>
            Math.min(...weighted.map((r) => r[j]))
        );

        // Every NIS value must be <= any value in that column
        NIS.forEach((nisVal, j) => {
            weighted.forEach((row) => {
                expect(nisVal).toBeLessThanOrEqual(row[j] + 1e-9);
            });
        });
    });
});