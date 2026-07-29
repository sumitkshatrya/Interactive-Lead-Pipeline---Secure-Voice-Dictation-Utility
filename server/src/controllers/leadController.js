import Lead from '../models/Lead.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/appError.js';
import { requireFields } from '../middleware/validators.js';

/**
 * Create a new lead
 * POST /api/leads
 */
export const createLead = asyncHandler(async (req, res) => {
  requireFields(req.body, [
    'companyName',
    'contactPerson',
    'contactEmail',
    'industry',
    'packagingType',
    'estimatedQuantity',
  ]);

  const {
    companyName,
    contactPerson,
    contactEmail,
    industry,
    packagingType,
    estimatedQuantity,
    complianceChecklist = [],
    desiredDeliveryDate = null,
  } = req.body;

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(contactEmail.trim())) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  // Validate estimated quantity
  if (
    isNaN(Number(estimatedQuantity)) ||
    Number(estimatedQuantity) <= 0
  ) {
    throw new AppError(
      'Estimated quantity must be greater than zero.',
      400
    );
  }

  const lead = await Lead.create({
    submittedBy: req.user?.sub || null,

    companyName: companyName.trim(),
    contactPerson: contactPerson.trim(),
    contactEmail: contactEmail.trim().toLowerCase(),

    industry: industry.trim(),
    packagingType: packagingType.trim(),

    estimatedQuantity: Number(estimatedQuantity),

    complianceChecklist,

    desiredDeliveryDate,
  });

  // Make available to activity logger middleware
  res.locals.leadId = lead._id;

  return res.status(201).json({
    success: true,
    message: 'Lead created successfully.',
    lead: {
      id: lead._id,
      companyName: lead.companyName,
      contactPerson: lead.contactPerson,
      contactEmail: lead.contactEmail,
      industry: lead.industry,
      packagingType: lead.packagingType,
      estimatedQuantity: lead.estimatedQuantity,
      complianceChecklist: lead.complianceChecklist,
      desiredDeliveryDate: lead.desiredDeliveryDate,
      createdAt: lead.createdAt,
    },
  });
});