const User = require('../models/User');
const Lead = require('../models/Lead');
const VoiceNote = require('../models/VoiceNote');
const ActivityLog = require('../models/ActivityLog');
const { asyncHandler } = require('../utils/asyncHandler');
const { Parser } = require('json2csv');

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

const getActivityLog = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const { username, action, startDate, endDate } = req.query;
  const filter = {};
  if (username) {
    // Case-insensitive partial match
    filter.username = { $regex: username, $options: 'i' };
  }
  if (action) {
    filter.action = action;
  }
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endOfDay;
    }
  }

  const [logs, total, distinctActions] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ActivityLog.countDocuments(filter),
    ActivityLog.distinct('action', { action: { $ne: null } }) // Get all unique action types
  ]);

  return res.json({
    logs,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    distinctActions
  });
});

const exportActivityLog = asyncHandler(async (req, res) => {
  const { username, action, startDate, endDate } = req.query;
  const filter = {};
  if (username) {
    filter.username = { $regex: username, $options: 'i' };
  }
  if (action) {
    filter.action = action;
  }
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endOfDay;
    }
  }

  const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).lean();

  if (logs.length === 0) {
    return res.status(404).json({ message: 'No logs found for the selected filters.' });
  }

  const fields = [
    { label: 'ID', value: '_id' },
    { label: 'Timestamp', value: 'createdAt' },
    { label: 'Username', value: 'username' },
    { label: 'Action', value: 'action' },
    { label: 'Details', value: (row) => (row.details ? JSON.stringify(row.details) : '') }
  ];
  const json2csvParser = new Parser({ fields });
  const csv = json2csvParser.parse(logs);

  const date = new Date().toISOString().split('T')[0];
  const fileName = `activity-log-${date}.csv`;

  res.header('Content-Type', 'text/csv');
  res.attachment(fileName);
  return res.send(csv);
});



module.exports = { getDashboardStats, getUsers, getUserById, getLeads, getTranscriptions, getActivityLog, exportActivityLog };
