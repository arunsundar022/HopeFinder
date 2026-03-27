const express = require('express');
const {
  getTrials,
  getSynonyms,
  getDefinition,
  bustCache,
} = require('../controllers/integrationController');

const router = express.Router();

router.get('/trials', getTrials);
router.get('/synonyms/:orphacode', getSynonyms);
router.get('/definition/:orphacode', getDefinition);
router.delete('/cache/:conditionCode', bustCache);

module.exports = router;

