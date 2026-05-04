const axios = require('axios');

// Simple in-memory cache (replace with Redis later if needed)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

class ClinicalTrialsAdapter {
    async fetchAndNormalize({ condition, status = 'RECRUITING,ACTIVE_NOT_RECRUITING,NOT_YET_RECRUITING', phase, pageSize = 200 }) {
        const cacheKey = `ct:${condition}:${status}:${phase || 'any'}:${pageSize}`;

        // Check cache
        const cached = cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.data;

        const params = { 'query.cond': condition, 'filter.overallStatus': status, pageSize };
        if (phase) params['filter.phase'] = phase;

        const response = await axios.get(
            `${process.env.CLINICAL_TRIALS_BASE_URL}/studies`, { params, timeout: 15000 });

        const normalized = this.normalize(response.data);

        // Store in cache
        cache.set(cacheKey, { data: normalized, timestamp: Date.now() });
        return normalized;
    }

    normalize(rawData) {
        return (rawData?.studies || []).map((s) => ({
            nctId: s.protocolSection?.identificationModule?.nctId || 'UNKNOWN',
            title: s.protocolSection?.identificationModule?.officialTitle || 'No title',
            phase: s.protocolSection?.designModule?.phases?.[0] || 'N/A',
            status: s.protocolSection?.statusModule?.overallStatus || 'UNKNOWN',
            locations: s.protocolSection?.contactsLocationsModule?.locations || [],
            eligibility: s.protocolSection?.eligibilityModule || {},
            conditions: s.protocolSection?.conditionsModule?.conditions || [],
        }));
    }
}

module.exports = ClinicalTrialsAdapter;