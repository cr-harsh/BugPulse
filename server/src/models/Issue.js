import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    fingerprint: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    errorType: {
      type: String,
    },
    normalizedMessage: {
      type: String,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['unresolved', 'resolved'],
      default: 'unresolved',
    },
    occurrenceCount: {
      type: Number,
      default: 1,
    },
    firstSeen: {
      type: Date,
      default: Date.now,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    latestEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErrorEvent',
    },
    aiAnalysis: {
      summary: { type: String },
      probableRootCause: { type: String },
      explanation: { type: String },
      suggestedFix: { type: String },
      debuggingSteps: { type: String },
      preventionTips: { type: String },
      confidence: { type: Number },
      severityAssessment: { type: String },
      generatedAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index on project + fingerprint to prevent duplicate issues per project
issueSchema.index({ project: 1, fingerprint: 1 }, { unique: true });

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
