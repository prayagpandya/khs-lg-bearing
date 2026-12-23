import mongoose from 'mongoose';

export const CANDIDATE_STATUSES = [
  'applied',
  'shortlisted',
  'interviewed',
  'offered',
  'hired',
  'rejected'
];

const CandidateSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    location: { type: String, default: '', trim: true },
    qualification: { type: String, default: '', trim: true },
    experience: { type: String, default: '', trim: true },
    currentCompany: { type: String, default: '', trim: true },
    resumeLink: { type: String, default: '', trim: true },
    cvFileName: { type: String, default: '', trim: true },
    cvMimeType: { type: String, default: 'application/pdf', trim: true },
    cvData: { type: String, default: '' },
    message: { type: String, default: '', trim: true },
    jobId: { type: String, default: '', trim: true },
    jobTitle: { type: String, required: true, trim: true },
    department: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: CANDIDATE_STATUSES,
      default: 'applied',
      index: true
    },
    notes: { type: String, default: '', trim: true }
  },
  {
    timestamps: true,
    collection: 'candidates'
  }
);

CandidateSchema.index({
  fullName: 'text',
  email: 'text',
  mobile: 'text',
  location: 'text',
  qualification: 'text',
  jobTitle: 'text',
  currentCompany: 'text'
});

export const Candidate =
  mongoose.models.Candidate || mongoose.model('Candidate', CandidateSchema);
