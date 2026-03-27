const axios = require('axios');
const ApiAdapter = require('./ApiAdapter');

class OrphanetAdapter extends ApiAdapter {
  async fetchRaw({ orphacode }) {
    const baseUrl =
      process.env.ORPHANET_BASE_URL ||
      'https://api.orphadata.com';

    const response = await axios.get(
      `${baseUrl}/rd-cross-referencing/orphacodes/${encodeURIComponent(
        orphacode
      )}`
    );

    return response.data;
  }

  normalize(rawData) {
    const data = rawData?.data || rawData;

    return {
      name: data?.name,
      synonyms: data?.synonymList?.synonym || [],
      definition: data?.definition,
      orphacode: data?.orphacode,
    };
  }
}

module.exports = OrphanetAdapter;

