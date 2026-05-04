const router = require('express').Router();

const ctrl = require('../controllers/profileController');

const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');

router.get('/api/profile', verifyJWT, ctrl.getProfile);

router.put('/api/profile', verifyJWT, ctrl.upsertProfile);

router.patch('/api/profile/weights', verifyJWT, ctrl.updateWeights);

router.get('/api/profile/watchlist', verifyJWT, ctrl.getSavedTrials);

router.post('/api/profile/watchlist', verifyJWT, ctrl.addSavedTrial);

router.delete('/api/profile/watchlist/:trialId', verifyJWT, ctrl.removeSavedTrial);

router.get(
  '/internal/profile/:userId',
  requireServiceKey,
  ctrl.getProfileById
);

module.exports = router;