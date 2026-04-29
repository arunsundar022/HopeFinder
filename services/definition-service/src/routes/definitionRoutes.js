const router = require('express').Router();
const { verifyJWT } = require('../middleware/authMiddleware');
const { requireServiceKey } = require('../middleware/requireServiceKey');
const ctrl = require('../controllers/definitionController');

router.get('/api/definitions/synonym/:orphacode', verifyJWT, ctrl.getSynonyms);
router.get('/api/definitions/definition/:orphacode', verifyJWT, ctrl.getDefinition);
router.get('/internal/definition/:orphacode', requireServiceKey, ctrl.getDefinitionInternal);

module.exports = router;
