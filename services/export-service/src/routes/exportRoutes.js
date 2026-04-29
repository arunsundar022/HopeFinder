const router = require('express').Router();
const { verifyJWT } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/exportController');

// UC13 â€” Stream PDF export of ranked trials
router.post('/api/export/trials', verifyJWT, ctrl.exportTrials);

module.exports = router;
