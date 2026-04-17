class ClinicalTrialsAdapter {
async fetchAndNormalize({ condition, status = 'RECRUITING', phase, pageSize = 100 }) {
        const cacheKey = `ct:${condition}:${status}:${phase || 'any'}:${pageSize}`;
        const cached = await cache.get(cacheKey);
        if (cached) return cached;
        const params = { 'query.cond': condition, 'filter.overallStatus': status, pageSize };
        if (phase) params['filter.phase'] = phase;
        const response = await axios.get(
            `${process.env.CLINICAL_TRIALS_BASE_URL}/studies`, { params, timeout: 15000 });
        const normalized = this.normalize(response.data);
        await cache.set(cacheKey, normalized);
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