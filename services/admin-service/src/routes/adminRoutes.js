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

router.get(
  '/api/admin/logs',
  verifyJWT,
  requireAdmin,
  ctrl.getLogs
);

module.exports = router;