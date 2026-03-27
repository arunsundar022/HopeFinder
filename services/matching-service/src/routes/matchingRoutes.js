const express = require('express');
const { verifyJWT } = require('../../../../shared/middleware/authMiddleware');
const { rankTrials, getTrial, rankTrialsInternal } = require('../controllers/matchingController');

const router = express.Router();

router.get('/rank', verifyJWT, rankTrials);
router.get('/rank-internal', rankTrialsInternal); // internal: no auth, for notification-service cron
router.get('/:nctId', verifyJWT, getTrial);

module.exports = router;
