/**
 * Base Observer interface for the Observer pattern.
 * Concrete observers (e.g. UserObserver) implement update().
 */
class Observer {
  get id() {
    throw new Error('Observer must define id');
  }

  async update(newTrials, conditionCode) {
    throw new Error('Observer must implement update(newTrials, conditionCode)');
  }
}

module.exports = Observer;
