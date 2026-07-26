import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    environment: {
      type: String,
      required: [true, 'Environment is required'],
      default: 'production',
      trim: true,
    },
    apiKey: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Code Comment: Production systems normally hash API keys before storing them.
// Storing them in plain text for Version 1 allows users to retrieve and copy them from the dashboard.

const Project = mongoose.model('Project', projectSchema);

export default Project;
