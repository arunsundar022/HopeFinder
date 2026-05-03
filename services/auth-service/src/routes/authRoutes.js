const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { verifyJWT } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/authController');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many auth requests — try again in 15 minutes' },
});

router.post('/register', authLimiter, ctrl.register);
router.post('/login',    authLimiter, ctrl.login);
router.post('/refresh',              ctrl.refresh);
router.post('/logout',  verifyJWT,   ctrl.logout);
router.get('/me',       verifyJWT,   ctrl.me);
router.delete('/account', verifyJWT, ctrl.deleteAccount);

module.exports = router;
