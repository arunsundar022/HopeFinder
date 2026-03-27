const UserObserver = require('./UserObserver');
const Subscription = require('../models/Subscription');

/**
 * TrialScanSubject — Observer pattern Subject.
 * Loads observers from active subscriptions and notifies them when new ranked trials are available.
 */
class TrialScanSubject {
  constructor() {
    this.observers = [];
  }

  attach(observer) {
    this.observers.push(observer);
  }

  detach(observerId) {
    this.observers = this.observers.filter((o) => o.id !== observerId);
  }

  async notify(newTrials, conditionCode) {
    for (const observer of this.observers) {
      await observer.update(newTrials, conditionCode);
    }
  }

  async loadObservers() {
    this.observers = [];
    const subscriptions = await Subscription.find({ active: true }).lean();
    subscriptions.forEach((sub) => this.attach(new UserObserver(sub)));
  }
}

module.exports = TrialScanSubject;
