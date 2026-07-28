import Lead from '../models/Lead.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields } from '../middleware/validators.js';

export const createLead = asyncHandler(async (req, res) => {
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

  res.locals.leadId = lead._id;

  return res.status(201).json({ message: 'Lead saved successfully', leadId: lead._id });
});
