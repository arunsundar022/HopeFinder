const express = require('express');
const { verifyJWT } = require('../../../../shared/middleware/authMiddleware');
const {
  getWatchlist,
  createSubscription,
  deleteSubscription,
} = require('../controllers/notificationController');

const router = express.Router();
router.use(verifyJWT);

router.get('/', getWatchlist);
router.post('/', createSubscription);
router.delete('/:id', deleteSubscription);

module.exports = router;
