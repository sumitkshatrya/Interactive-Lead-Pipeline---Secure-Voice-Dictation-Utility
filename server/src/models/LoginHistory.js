const mongoose = require('mongoose');

const LoginHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    username: { type: String, required: true },
    ipAddress: { type: String },
    userAgent: { type: String },
    success: { type: Boolean, default: true },
    loginAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

module.exports = mongoose.model('LoginHistory', LoginHistorySchema);

