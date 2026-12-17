import mongoose from 'mongoose';

export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];
export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

function isValidHttpUrl(value) {
  if (!value) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Application must belong to a user.'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters.'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required.'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters.'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Full-time, Internship, or Part-time.',
      },
      default: 'Full-time',
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters.'],
    },
    salary: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Salary cannot exceed 80 characters.'],
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Assessment, Interview, Selected, or Rejected.',
      },
      default: 'Applied',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Description cannot exceed 3000 characters.'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidHttpUrl,
        message: 'Job URL must be a valid http:// or https:// URL.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound indexes speed up per-user listing sorted by date and per-user status aggregation.
applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, status: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
