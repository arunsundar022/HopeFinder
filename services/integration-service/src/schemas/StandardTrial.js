class StandardTrial {
  constructor({
    nctId,
    title,
    phase,
    status,
    locations = [],
    eligibility = {},
    conditions = [],
  }) {
    this.nctId = nctId;
    this.title = title;
    this.phase = phase;
    this.status = status;
    this.locations = locations;
    this.eligibility = eligibility;
    this.conditions = conditions;
  }
}

module.exports = StandardTrial;

