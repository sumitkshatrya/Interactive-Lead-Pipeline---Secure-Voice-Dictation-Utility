const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema(
  {
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    companyName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    industry: { type: String, required: true, trim: true },

    packagingType: { type: String, required: true, trim: true },
    estimatedQuantity: { type: Number, required: true, min: 1, max: 1000000000 },

    complianceChecklist: { type: [String], default: [] },

    desiredDeliveryDate: { type: Date },

    createdAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

module.exports = mongoose.model('Lead', LeadSchema);
