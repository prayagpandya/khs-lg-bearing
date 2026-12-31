import mongoose from 'mongoose';

const BrandSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true },
    country: { type: String, default: '', trim: true },
    partnershipRole: { type: String, default: '', trim: true },
    isDefault: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    collection: 'brands'
  }
);

export const Brand = mongoose.models.Brand || mongoose.model('Brand', BrandSchema);
