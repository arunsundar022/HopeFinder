const router = require('express').Router();

const ctrl = require('../controllers/profileController');

const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');

router.get('/api/profile', verifyJWT, ctrl.getProfile);

router.put('/api/profile', verifyJWT, ctrl.upsertProfile);

router.patch('/api/profile/weights', verifyJWT, ctrl.updateWeights);

router.get(
  '/internal/profile/:userId',
  requireServiceKey,
  ctrl.getProfileById
);

module.exports = router;