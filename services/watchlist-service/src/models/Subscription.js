const mongoose = require('mongoose');
const SubscriptionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    trialId: { type: String, required: true },
    trialName: String,
    matchScore: { type: Number, default: 0 },
}, { timestamps: true });
SubscriptionSchema.index({ userId: 1, trialId: 1 }, { unique: true });
module.exports = mongoose.model('Subscription', SubscriptionSchema);
