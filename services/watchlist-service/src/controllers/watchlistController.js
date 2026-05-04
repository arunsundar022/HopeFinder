const Subscription = require('../models/Subscription');
const logger = require('../utils/logger');

exports.getAll = async (req, res) => {
  try {
    const subs = await Subscription.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) {
    logger.error('getAll error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
};

exports.subscribe = async (req, res) => {
  try {
    const { conditionCode, conditionName, alertThreshold } = req.body;
    const sub = await Subscription.create({
      userId: req.user.id,
      conditionCode,
      conditionName,
      alertThreshold: alertThreshold ?? 0.75,
    });
    res.status(201).json(sub);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ error: 'Already subscribed to this condition' });
    logger.error('subscribe error', { err: err.message });
    res.status(500).json({ error: 'Failed to subscribe' });
  }
};

exports.unsubscribe = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!sub) return res.status(404).json({ error: 'Subscription not found' });
    res.json({ message: 'Unsubscribed successfully' });
  } catch (err) {
    logger.error('unsubscribe error', { err: err.message });
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
};

exports.getActiveInternal = async (req, res) => {
  try {
    const subs = await Subscription.find({ active: true });
    res.json(subs);
  } catch (err) {
    logger.error('getActiveInternal error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch active subscriptions' });
  }
};

exports.exportCsv = async (req, res) => {
  try {
    const subs = await Subscription.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const header = ['ID', 'Condition Code', 'Condition Name', 'Alert Threshold', 'Active', 'Last Scanned At', 'Created At'];
    const escapeCsv = (value) => {
      if (value == null) return '';
      const str = String(value);
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = subs.map((sub) => [
      escapeCsv(sub._id),
      escapeCsv(sub.conditionCode),
      escapeCsv(sub.conditionName),
      escapeCsv(sub.alertThreshold),
      escapeCsv(sub.active),
      escapeCsv(sub.lastScannedAt ? sub.lastScannedAt.toISOString() : ''),
      escapeCsv(sub.createdAt ? sub.createdAt.toISOString() : ''),
    ].join(','));

    const csv = [header.join(','), ...csvRows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="hopefinder-watchlist-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  } catch (err) {
    logger.error('exportCsv error', { err: err.message });
    res.status(500).json({ error: 'Failed to export watchlist' });
  }
};
