const OrphanetAdapter = require('../adapters/OrphanetAdapter');
const logger = require('../utils/logger');

const adapter = new OrphanetAdapter();

exports.getSynonyms = async (req, res) => {
  try {
    const { orphacode } = req.params;
    const data = await adapter.fetch({ orphacode });
    res.json({ orphacode, synonyms: data.synonyms || [] });
  } catch (err) {
    logger.error('getSynonyms error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch synonyms' });
  }
};

exports.getDefinition = async (req, res) => {
  try {
    const { orphacode } = req.params;
    const data = await adapter.fetch({ orphacode });
    res.json({ orphacode, name: data.name, definition: data.definition });
  } catch (err) {
    logger.error('getDefinition error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch definition' });
  }
};

exports.getDefinitionInternal = async (req, res) => {
  try {
    const { orphacode } = req.params;
    const data = await adapter.fetch({ orphacode });
    res.json(data);
  } catch (err) {
    logger.error('getDefinitionInternal error', { err: err.message });
    res.status(500).json({ error: 'Failed to fetch definition' });
  }
};
