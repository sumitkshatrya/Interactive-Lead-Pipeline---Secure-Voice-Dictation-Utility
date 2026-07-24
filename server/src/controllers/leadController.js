const Lead = require('../models/Lead');
const { asyncHandler } = require('../utils/asyncHandler');
const { requireFields } = require('../middleware/validators');

const createLead = asyncHandler(async (req, res) => {
  requireFields(req.body, [
    'companyName',
    'contactPerson',
    'contactEmail',
    'industry',
    'packagingType',
    'estimatedQuantity'
  ]);

  const {
    companyName,
    contactPerson,
    contactEmail,
    industry,
    packagingType,
    estimatedQuantity,
    complianceChecklist,
    desiredDeliveryDate
  } = req.body;

  const lead = await Lead.create({
    submittedBy: req.user?.sub,
    companyName,
    contactPerson,
    contactEmail,
    industry,
    packagingType,
    estimatedQuantity,
    complianceChecklist: complianceChecklist || [],
    desiredDeliveryDate: desiredDeliveryDate || null
  });

  return res.status(201).json({ message: 'Lead saved successfully', leadId: lead._id });
});

module.exports = { createLead };
