import mongoose from 'mongoose';

const LoginHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    username: { type: String, required: true, index: true },
    ipAddress: { type: String },
    userAgent: { type: String },
    success: { type: Boolean, default: true },
    loginAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

export default mongoose.model('LoginHistory', LoginHistorySchema);
