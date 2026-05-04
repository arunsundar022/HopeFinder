const axios = require('axios');
const cache = require('../cache/redisCache');
const logger = require('../utils/logger');

class OrphanetAdapter {
    async fetch({ orphacode }) {
        const cacheKey = `orphanet:${orphacode}`;
        const cached = await cache.get(cacheKey);
        if (cached) return cached;
        try {
            const response = await axios.get(
                `${process.env.ORPHANET_BASE_URL}/rd-cross-referencing/orphacodes/${orphacode}`,
                { timeout: 10000 });
            const result = this.normalize(response.data);
            await cache.set(cacheKey, result); // 6h TTL
            return result;
        } catch (err) {
            logger.warn('Orphanet fetch failed', { orphacode, err: err.message });
            return { name: null, synonyms: [], definition: null, orphacode };
        }
    }
    normalize(rawData) {
        if (!rawData) return { name: null, synonyms: [], definition: null, orphacode: null };
        return {
            name: rawData.data?.name || null,
            synonyms: rawData.data?.synonymList?.synonym || [],
            definition: rawData.data?.definition || null, // UC12 tooltip
            orphacode: rawData.data?.orphacode || null,
        };
    }
}
module.exports = OrphanetAdapter;
