const VoiceNote = require('../models/VoiceNote');
const { asyncHandler } = require('../utils/asyncHandler');
const { transcribeAudioBuffer } = require('../services/deepgramService');

const transcribe = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    return res.status(400).json({ message: 'No audio file provided' });
  }
  if (!req.file.originalname) {
    req.file.originalname = 'audio.webm';
  }

  try {
    const transcriptionResult = await transcribeAudioBuffer(req.file.buffer, req.file.mimetype);

    // Extract the actual transcribed text from the Deepgram response.
    const transcript = transcriptionResult.results.channels[0].alternatives[0].transcript;

    const note = await VoiceNote.create({
      userId: req.user.sub === 'admin' ? undefined : req.user.sub,
      transcript: transcript || '(No speech detected)',
      originalFileName: req.file.originalname
    });

    return res.status(201).json({ message: 'Transcription complete', note });
  } catch (error) {
    // Pass error to error middleware
    throw error;
  }
});

module.exports = { transcribe };
