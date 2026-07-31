import Issue from '../models/Issue.js';
import Project from '../models/Project.js';

import ErrorEvent from '../models/ErrorEvent.js';
import ApiError from '../utils/ApiError.js';
import groqService from './groq.service.js';

/**
 * Verify that the project belongs to the authenticated user.
 */
const verifyProjectOwnership = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  if (project.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'Access denied to this project');
  }
  return project;
};

/**
 * Build a Mongoose filter object based on query params.
 * Supports search on title/description, severity, status, and date range.
 */
const buildIssueFilter = (query, userId) => {
  const { search, severity, status, startDate, endDate, projectId } = query;
  const filter = {};

  if (projectId) {
    filter.project = projectId;
  }
  // Ownership enforced later via project verification

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }
  if (severity) filter.severity = severity;
  if (status) filter.status = status;
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }
  return filter;
};

export const listIssues = async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const userId = req.user.id;

  const filter = buildIssueFilter(req.query, userId);

  // If a project filter is supplied, verify ownership once.
  if (filter.project) {
    await verifyProjectOwnership(filter.project, userId);
  } else {
    // When no explicit project, limit to user's projects.
    const userProjects = await Project.find({ user: userId }).select('_id');
    filter.project = { $in: userProjects.map(p => p._id) };
  }

  const issues = await Issue.find(filter)
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Issue.countDocuments(filter);

  res.status(200).json({
    success: true,
    data: { issues, total, page: parseInt(page), limit: parseInt(limit) },
  });
};

export const getIssue = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const issue = await Issue.findById(id)
    .populate('project', 'name')
    .populate('latestEvent');
  if (!issue) throw new ApiError(404, 'Issue not found');

  // Verify ownership via the issue's project
  await verifyProjectOwnership(issue.project._id, userId);

  // Note: aiAnalysis is an embedded subdocument on Issue (not a ref),
  // so it's already included — no populate needed for it.

  res.status(200).json({ success: true, data: issue });
};

export const updateIssueStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // expected 'resolved' or 'unresolved'
  const userId = req.user.id;

  const issue = await Issue.findById(id);
  if (!issue) throw new ApiError(404, 'Issue not found');

  await verifyProjectOwnership(issue.project, userId);

  if (!['resolved', 'unresolved'].includes(status)) {
    throw new ApiError(400, 'Invalid status value');
  }
  issue.status = status;
  await issue.save();

  res.status(200).json({ success: true, data: issue });
};

export const getRecentEvents = async (req, res) => {
  const { id } = req.params; // issue id
  const { limit = 10 } = req.query;
  const userId = req.user.id;

  const issue = await Issue.findById(id);
  if (!issue) throw new ApiError(404, 'Issue not found');
  await verifyProjectOwnership(issue.project, userId);

  const events = await ErrorEvent.find({ issue: id })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  res.status(200).json({ success: true, data: events });
};

export const triggerAIAnalysis = async (req, res) => {
  const { id } = req.params; // issue id
  const userId = req.user.id;

  const issue = await Issue.findById(id);
  if (!issue) throw new ApiError(404, 'Issue not found');
  await verifyProjectOwnership(issue.project, userId);

  // Pull latest event for context
  const latestEvent = await ErrorEvent.findById(issue.latestEvent);
  if (!latestEvent) {
    throw new ApiError(400, 'No event data available for analysis');
  }

  // Call the AI service (imported singleton, not app.locals)
  const analysisResult = await groqService.analyzeError(latestEvent);

  // aiAnalysis is an embedded subdocument on Issue (see models/Issue.js) —
  // save it directly rather than creating a separate AIAnalysis document.
  issue.aiAnalysis = { ...analysisResult, generatedAt: new Date() };
  await issue.save();

  res.status(200).json({ success: true, data: issue.aiAnalysis });
};
