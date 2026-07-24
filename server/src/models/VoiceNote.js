const mongoose = require('mongoose');

const VoiceNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    transcript: { type: String, required: true, trim: true },
    originalFileName: { type: String },

    // optional metadata
    audioDurationMs: { type: Number },

    createdAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

module.exports = mongoose.model('VoiceNote', VoiceNoteSchema);
