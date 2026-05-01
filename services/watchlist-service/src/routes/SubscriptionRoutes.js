const router = require('express').Router();
const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');
const ctrl = require('../controllers/watchlistController');

router.get('/api/watchlist', verifyJWT, ctrl.getAll);
router.get('/api/watchlist/export', verifyJWT, ctrl.exportCsv);
router.post('/api/watchlist', verifyJWT, ctrl.subscribe);
router.delete('/api/watchlist/:id', verifyJWT, ctrl.unsubscribe);
router.get('/internal/subscriptions/active', requireServiceKey, ctrl.getActiveInternal);

module.exports = router;
