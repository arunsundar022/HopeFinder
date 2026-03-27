const ClinicalTrialsAdapter = require('../adapters/ClinicalTrialsAdapter');
const OrphanetAdapter = require('../adapters/OrphanetAdapter');
const TrialsCache = require('../../../../shared/models/TrialsCache');
const redisCache = require('../cache/redisCache');

const clinicalTrialsAdapter = new ClinicalTrialsAdapter();
const orphanetAdapter = new OrphanetAdapter();

async function getTrials(req, res, next) {
  try {
    const { condition, pageSize } = req.query;
    if (!condition) {
      return res.status(400).json({ error: 'condition query param is required' });
    }

    const key = `trials:${condition.toLowerCase()}`;

    const redisCached = await redisCache.get(key);
    if (redisCached) {
      return res.json(redisCached);
    }

    const mongoCached = await TrialsCache.findOne({
      conditionCode: condition.toLowerCase(),
      expiresAt: { $gt: new Date() },
    }).lean();

    if (mongoCached) {
      await redisCache.setWithTTL(key, mongoCached.trials);
      return res.json(mongoCached.trials);
    }

    const trials = await clinicalTrialsAdapter.fetchAndNormalize({
      condition,
      pageSize: Number(pageSize) || 100,
    });

    const sixHoursFromNow = new Date(Date.now() + 6 * 60 * 60 * 1000);

    await TrialsCache.findOneAndUpdate(
      { conditionCode: condition.toLowerCase() },
      { conditionCode: condition.toLowerCase(), trials, cachedAt: new Date(), expiresAt: sixHoursFromNow },
      { upsert: true, new: true }
    );

    await redisCache.setWithTTL(key, trials);

    return res.json(trials);
  } catch (err) {
    next(err);
  }
}

async function getSynonyms(req, res, next) {
  try {
    const { orphacode } = req.params;
    if (!orphacode) {
      return res.status(400).json({ error: 'orphacode is required' });
    }

    const result = await orphanetAdapter.fetchAndNormalize({ orphacode });
    return res.json({ synonyms: result.synonyms || [], orphacode: result.orphacode, name: result.name });
  } catch (err) {
    next(err);
  }
}

async function getDefinition(req, res, next) {
  try {
    const { orphacode } = req.params;
    if (!orphacode) {
      return res.status(400).json({ error: 'orphacode is required' });
    }

    const result = await orphanetAdapter.fetchAndNormalize({ orphacode });
    return res.json({
      orphacode: result.orphacode,
      name: result.name,
      definition: result.definition,
    });
  } catch (err) {
    next(err);
  }
}

async function bustCache(req, res, next) {
  try {
    const { conditionCode } = req.params;
    if (!conditionCode) {
      return res.status(400).json({ error: 'conditionCode is required' });
    }

    const key = `trials:${conditionCode.toLowerCase()}`;
    await redisCache.del(key);
    await TrialsCache.deleteMany({ conditionCode: conditionCode.toLowerCase() });

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTrials,
  getSynonyms,
  getDefinition,
  bustCache,
};

