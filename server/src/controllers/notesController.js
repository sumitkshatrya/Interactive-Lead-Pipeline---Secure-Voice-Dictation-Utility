const VoiceNote = require('../models/VoiceNote');
const mongoose = require('mongoose');
const { asyncHandler } = require('../utils/asyncHandler');

const getNotes = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { userId: req.user.sub };
  const notes = await VoiceNote.find(filter).sort({ createdAt: -1 }).limit(200);
  return res.json({ notes });
});

const deleteNote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid note id' });
  const filter = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user.sub };
  const note = await VoiceNote.findOneAndDelete(filter);

  if (!note) return res.status(404).json({ message: 'Note not found' });

  return res.json({ message: 'Note deleted' });
});

module.exports = { getNotes, deleteNote };
