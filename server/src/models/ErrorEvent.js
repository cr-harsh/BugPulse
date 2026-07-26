import mongoose from 'mongoose';

const errorEventSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    errorType: {
      type: String,
    },
    stackTrace: {
      type: String,
    },
    url: {
      type: String,
    },
    environment: {
      type: String,
    },
    browser: {
      type: String,
    },
    operatingSystem: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const ErrorEvent = mongoose.model('ErrorEvent', errorEventSchema);

export default ErrorEvent;
