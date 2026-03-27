const express = require('express');
const cookieParser = require('cookie-parser');
const { verifyJWT, requireRole } = require('../../../../shared/middleware/authMiddleware');
const {
  validate,
  registerSchema,
  loginSchema,
} = require('../middleware/validateRequest');
const {
  register,
  login,
  refresh,
  logout,
  me,
  listUsers,
} = require('../controllers/authController');

const router = express.Router();

router.use(cookieParser());

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', verifyJWT, logout);
router.get('/me', verifyJWT, me);
router.get('/users', verifyJWT, requireRole('admin'), listUsers);

module.exports = router;

