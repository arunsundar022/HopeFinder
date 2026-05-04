const cron = require('node-cron');
const serviceClient = require('../utils/serviceClient');
const logger = require('../utils/logger');

const WATCHLIST_URL = process.env.WATCHLIST_SERVICE_URL;
const TRIAL_URL = process.env.TRIAL_SERVICE_URL;
const NOTIFICATION_URL = process.env.NOTIFICATION_SERVICE_URL;

cron.schedule('0 0 * * *', async () => {
  logger.info('UC10 — Daily scan started');

  try {
    const { data: subs } = await serviceClient.get(
      `${WATCHLIST_URL}/internal/subscriptions/active`
    );

    const byCondition = {};

    subs.forEach((sub) => {
      if (!byCondition[sub.conditionCode]) {
        byCondition[sub.conditionCode] = [];
      }

      byCondition[sub.conditionCode].push(sub);
    });

    for (const [condition, condSubs] of Object.entries(byCondition)) {

      const { data } = await serviceClient.get(
        `${TRIAL_URL}/internal/trials/rank?condition=${encodeURIComponent(condition)}`
      );

      const rankedTrials = data.trials || [];

      for (const sub of condSubs) {

        const matches = rankedTrials.filter(
          (trial) => trial.matchScore >= sub.alertThreshold
        );

        for (const trial of matches) {

          await serviceClient.post(
            `${NOTIFICATION_URL}/internal/notifications`,
            {
              userId: sub.userId,
              trialId: trial.nctId,
              trialTitle: trial.title,
              matchScore: trial.matchScore,
              message:
                `New trial: "${trial.title}" - ${Math.round(trial.matchScore * 100)}% match`
            }
          );

        }
      }
    }

    logger.info('UC10 — Daily scan complete');

  } catch (err) {
    logger.error('UC10 — Scan failed', { err: err.message });
  }
});