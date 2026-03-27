const express = require('express');
const { verifyJWT } = require('../../../../shared/middleware/authMiddleware');
const {
  getNotifications,
  markRead,
  markAllRead,
} = require('../controllers/notificationController');

const router = express.Router();
router.use(verifyJWT);

router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);

module.exports = router;
