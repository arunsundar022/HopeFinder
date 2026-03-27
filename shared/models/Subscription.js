const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    conditionCode: { type: String, required: true },
    conditionName: String,
    alertThreshold: { type: Number, default: 0.75 },
    active: { type: Boolean, default: true },
    lastScannedAt: Date,
  },
  { timestamps: true }
);

SubscriptionSchema.index({ userId: 1, conditionCode: 1 }, { unique: true });

module.exports =
  mongoose.models.Subscription ||
  mongoose.model('Subscription', SubscriptionSchema);

