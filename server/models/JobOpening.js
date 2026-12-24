import mongoose from 'mongoose';

const JobOpeningSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    location: { type: String, default: 'Mumbai HO', trim: true },
    department: { type: String, required: true, trim: true },
    type: { type: String, default: 'Full Time', trim: true },
    overview: { type: String, required: true, trim: true },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    isActive: { type: Boolean, default: true, index: true }
  },
  {
    timestamps: true,
    collection: 'job_openings'
  }
);

export const JobOpening =
  mongoose.models.JobOpening || mongoose.model('JobOpening', JobOpeningSchema);
