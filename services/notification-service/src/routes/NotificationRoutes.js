const router = require('express').Router();
const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');
const ctrl = require('../controllers/notificationController');

router.get('/api/notifications', verifyJWT, ctrl.getUnread);
router.put('/api/notifications/:id/read', verifyJWT, ctrl.markRead);
router.put('/api/notifications/read-all', verifyJWT, ctrl.markAllRead);
router.post('/internal/notifications', requireServiceKey, ctrl.createInternal);

module.exports = router;
