const router = require('express').Router();
const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');
const ctrl = require('../controllers/trialController');

// Public API routes â€” UC04-UC08
router.get('/api/trials/rank', verifyJWT, ctrl.rankTrials);
router.get('/api/trials/:nctId', verifyJWT, ctrl.getTrialById);

// Internal route â€” called by scan-service (UC10)
router.get('/internal/trials/rank', requireServiceKey, ctrl.rankTrialsInternal);

module.exports = router;
