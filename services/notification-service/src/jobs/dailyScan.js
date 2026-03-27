const cron = require('node-cron');
const axios = require('axios');
const TrialScanSubject = require('../observer/Subject');
const Subscription = require('../models/Subscription');
const logger = require('../../../../shared/utils/logger');

const matchingServiceUrl =
  process.env.MATCHING_SERVICE_URL || 'http://localhost:4003';

async function fetchRankedTrials(condition) {
  const base = matchingServiceUrl.replace(/\/$/, '');
  const url = `${base}/api/trials/rank-internal`;
  const { data } = await axios.get(url, {
    params: { condition: condition || 'clinical trial' },
  });
  return Array.isArray(data) ? data : [];
}

async function runDailyScan() {
  try {
    const subject = new TrialScanSubject();
    await subject.loadObservers();
    const conditions = await Subscription.distinct('conditionCode', {
      active: true,
    });
    for (const condition of conditions) {
      const trials = await fetchRankedTrials(condition);
      await subject.notify(trials, condition);
    }
    logger.info('Daily scan completed', { conditions: conditions.length });
  } catch (err) {
    logger.error('Daily scan failed', { err });
  }
}

function startCron(schedule) {
  const expr = schedule || process.env.CRON_SCHEDULE || '0 0 * * *';
  cron.schedule(expr, runDailyScan);
  logger.info(`Notification cron scheduled: ${expr}`);
}

module.exports = { runDailyScan, startCron };
