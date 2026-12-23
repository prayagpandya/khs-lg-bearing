import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    brand: { type: String, default: 'KHS-LG', trim: true, index: true },
    categoryId: { type: String, required: true, trim: true, index: true },
    categoryName: { type: String, required: true, trim: true },
    subcategoryId: { type: String, required: true, trim: true, index: true },
    subcategoryName: { type: String, required: true, trim: true },
    short: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    motion: { type: String, default: '', trim: true },
    applications: { type: [String], default: [] },
    features: { type: [String], default: [] },
    series: { type: [String], default: [] },
    image: { type: String, default: '' },
    pdfUrl: { type: String, default: null },
    pdfFileName: { type: String, default: null },
    pdfTitle: { type: String, default: null },
    qualityStandard: { type: String, default: 'ISO 9001:2015 Certified', trim: true },
    availability: { type: String, default: 'Ready Stock & OEM Schedules', trim: true },
    variants: {
      type: [
        {
          partNumber: String,
          series: String,
          innerDiameter: Number,
          outerDiameter: Number,
          width: Number,
          dynamicLoadRating: Number,
          staticLoadRating: Number
        }
      ],
      default: []
    },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    collection: 'products'
  }
);

ProductSchema.index({ name: 'text', code: 'text', categoryName: 'text', subcategoryName: 'text' });

export const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
