const mongoose = require('mongoose');

const TrialsCacheSchema = new mongoose.Schema({
  conditionCode: { type: String, required: true, index: true },
  trials: [mongoose.Schema.Types.Mixed],
  cachedAt: { type: Date, default: Date.now },
  // TTL index: expiresAt used with expireAfterSeconds=0 to allow dynamic expiry
  expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
});

module.exports =
  mongoose.models.TrialsCache ||
  mongoose.model('TrialsCache', TrialsCacheSchema);

