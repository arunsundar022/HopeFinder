const Notification = require('../models/Notification');

/**
 * Concrete Observer: one per watchlist subscription.
 * When notified with ranked trials for its condition, creates notifications for high-scoring trials.
 */
class UserObserver {
  constructor(subscription) {
    this._subscription = subscription;
    this.id = subscription._id.toString();
    this.userId = subscription.userId;
    this.conditionCode = subscription.conditionCode;
    this.threshold = subscription.alertThreshold ?? 0.75;
  }

  async update(newTrials, conditionCode) {
    if (conditionCode !== this.conditionCode) return;
    const highScoreTrials = (newTrials || []).filter(
      (t) => (t.matchScore ?? 0) >= this.threshold
    );
    for (const trial of highScoreTrials) {
      await Notification.create({
        userId: this.userId,
        trialId: trial.nctId,
        trialTitle: trial.title,
        matchScore: trial.matchScore,
        message: `New trial matched: ${trial.title || trial.nctId} — ${Math.round((trial.matchScore || 0) * 100)}% match`,
      });
    }
  }
}

module.exports = UserObserver;
