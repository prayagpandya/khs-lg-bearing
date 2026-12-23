import mongoose from 'mongoose';

const SubcategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const CategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true, maxlength: 110 },
    subcategories: { type: [SubcategorySchema], default: [] }
  },
  {
    timestamps: true,
    collection: 'categories'
  }
);

export const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
