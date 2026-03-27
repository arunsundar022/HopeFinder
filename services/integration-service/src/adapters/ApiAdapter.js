class ApiAdapter {
  // eslint-disable-next-line no-unused-vars
  async fetchRaw(params) {
    throw new Error('Not implemented');
  }

  // eslint-disable-next-line no-unused-vars
  normalize(rawData) {
    throw new Error('Not implemented');
  }

  async fetchAndNormalize(params) {
    const raw = await this.fetchRaw(params);
    return this.normalize(raw);
  }
}

module.exports = ApiAdapter;

