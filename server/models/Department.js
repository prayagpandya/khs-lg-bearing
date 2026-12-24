import mongoose from 'mongoose';

const DepartmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true }
  },
  {
    timestamps: true,
    collection: 'departments'
  }
);

export const Department =
  mongoose.models.Department || mongoose.model('Department', DepartmentSchema);
