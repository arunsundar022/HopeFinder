const mongoose = require('mongoose');
const NotificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    trialId: String,
    trialTitle: String,
    matchScore: Number,
    message: String,
    read: { type: Boolean, default: false },
}, { timestamps: true });
NotificationSchema.index({ userId: 1, read: 1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });
