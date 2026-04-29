const Notification = require('../models/Notification');
const logger = require('../utils/logger');

// UC11 â€” Get all unread notifications for authenticated user
exports.getUnread = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id, read: false })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (err) {
    logger.error('getUnread error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// UC11 â€” Mark a single notification as read
exports.markRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (err) {
    logger.error('markRead error', { err: err.message });
    res.status(500).json({ error: 'Failed to mark as read' });
  }
};

// UC11 â€” Mark all notifications as read
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    logger.error('markAllRead error', { err: err.message });
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};

// Internal â€” called by scan-service (UC10) to push new match notifications
exports.createInternal = async (req, res) => {
  try {
    const { userId, trialId, trialTitle, matchScore, message } = req.body;
    if (!userId || !trialId) return res.status(400).json({ error: 'userId and trialId are required' });
    const notification = await Notification.create({
      userId,
      trialId,
      trialTitle,
      matchScore,
      message,
    });
    res.status(201).json(notification);
  } catch (err) {
    logger.error('createInternal error', { err: err.message });
    res.status(500).json({ error: 'Failed to create notification' });
  }
};
