const router = require('express').Router();

const ctrl = require('../controllers/adminController');

const { verifyJWT } = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/requireAdmin');

router.get(
  '/api/admin/users',
  verifyJWT,
  requireAdmin,
  ctrl.listUsers
);

router.patch(
  '/api/admin/users/:id',
  verifyJWT,
  requireAdmin,
  ctrl.updateUserStatus
);

router.get(
  '/api/admin/logs',
  verifyJWT,
  requireAdmin,
  ctrl.getLogs
);

router.get(
  '/api/admin/logs/export',
  verifyJWT,
  requireAdmin,
  ctrl.exportLogs
);

module.exports = router;