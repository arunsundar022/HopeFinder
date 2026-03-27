const axios = require('axios');
const ApiAdapter = require('./ApiAdapter');
const StandardTrial = require('../schemas/StandardTrial');

class ClinicalTrialsAdapter extends ApiAdapter {
  async fetchRaw({ condition, pageSize = 100 }) {
    const baseUrl =
      process.env.CLINICAL_TRIALS_BASE_URL ||
      'https://clinicaltrials.gov/api/v2';

    const response = await axios.get(`${baseUrl}/studies`, {
      params: {
        'query.cond': condition,
        'filter.overallStatus': 'RECRUITING',
        pageSize,
      },
    });

    return response.data;
  }

  normalize(rawData) {
    if (!rawData || !Array.isArray(rawData.studies)) return [];

    return rawData.studies.map(
      (study) =>
        new StandardTrial({
          nctId: study.protocolSection?.identificationModule?.nctId,
          title: study.protocolSection?.identificationModule?.officialTitle,
          phase:
            study.protocolSection?.designModule?.phases?.[0] ||
            study.protocolSection?.designModule?.phase ||
            'N/A',
          status: study.protocolSection?.statusModule?.overallStatus,
          locations:
            study.protocolSection?.contactsLocationsModule?.locations || [],
          eligibility: study.protocolSection?.eligibilityModule || {},
          conditions:
            study.protocolSection?.conditionsModule?.conditions || [],
        })
    );
  }
}

module.exports = ClinicalTrialsAdapter;

