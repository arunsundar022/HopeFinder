const express = require('express');
const { verifyJWT } = require('../../../../shared/middleware/authMiddleware');
const { exportPdf } = require('../controllers/exportController');

const router = express.Router();

router.post('/pdf', verifyJWT, exportPdf);

module.exports = router;

