import mongoose from 'mongoose';

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'quoted',
  'converted',
  'closed'
];

const LeadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    designation: { type: String, default: '', trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    mobile: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    message: { type: String, default: '', trim: true },
    productId: { type: String, default: '', trim: true, index: true },
    productName: { type: String, required: true, trim: true },
    brochureTitle: { type: String, default: '', trim: true },
    source: {
      type: String,
      enum: ['product_brochure', 'catalogue_brochure'],
      default: 'product_brochure'
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: 'new',
      index: true
    },
    notes: { type: String, default: '', trim: true }
  },
  {
    timestamps: true,
    collection: 'leads'
  }
);

LeadSchema.index({
  fullName: 'text',
  companyName: 'text',
  email: 'text',
  mobile: 'text',
  city: 'text',
  productName: 'text',
  brochureTitle: 'text'
});

export const Lead = mongoose.models.Lead || mongoose.model('Lead', LeadSchema);
