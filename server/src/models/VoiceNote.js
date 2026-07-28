import mongoose from 'mongoose';

const VoiceNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    transcript: { type: String, required: true, trim: true },
    originalFileName: { type: String },

   
    audioDurationMs: { type: Number },

    createdAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

export default mongoose.model('VoiceNote', VoiceNoteSchema);
