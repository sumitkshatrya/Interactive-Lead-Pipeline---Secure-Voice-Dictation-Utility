const User = require('../models/User');
const Lead = require('../models/Lead');
const VoiceNote = require('../models/VoiceNote');
const { asyncHandler } = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalLeads, totalTranscriptions, recentLeads, recentTranscriptions] = await Promise.all([
    User.countDocuments(),
    Lead.countDocuments(),
    VoiceNote.countDocuments(),
    Lead.find().sort({ createdAt: -1 }).limit(10).lean(),
    VoiceNote.find().sort({ createdAt: -1 }).limit(10).lean()
  ]);

  return res.json({
    stats: {
      totalUsers,
      totalLeads,
      totalTranscriptions
    },
    recentLeads,
    recentTranscriptions
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments()
  ]);

  return res.json({
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) return res.status(404).json({ message: 'User not found' });

  const [leads, transcriptions] = await Promise.all([
    Lead.find({ submittedBy: user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    VoiceNote.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).lean()
  ]);

  return res.json({ user, leads, transcriptions });
});

const getLeads = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [leads, total] = await Promise.all([
    Lead.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('submittedBy', 'username role').lean(),
    Lead.countDocuments()
  ]);

  return res.json({
    leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});

const getTranscriptions = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [transcriptions, total] = await Promise.all([
    VoiceNote.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'username role').lean(),
    VoiceNote.countDocuments()
  ]);

  return res.json({
    transcriptions,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});

module.exports = { getDashboardStats, getUsers, getUserById, getLeads, getTranscriptions };

