const express = require('express');
const { verifyJWT } = require('../../../../shared/middleware/authMiddleware');
const {
  getProfile,
  updateProfile,
  updateWeights,
  getSavedTrials,
  saveTrial,
  unsaveTrial,
} = require('../controllers/profileController');

const router = express.Router();

router.use(verifyJWT);

router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/weights', updateWeights);
router.get('/saved-trials', getSavedTrials);
router.post('/saved-trials/:nctId', saveTrial);
router.delete('/saved-trials/:nctId', unsaveTrial);

module.exports = router;
