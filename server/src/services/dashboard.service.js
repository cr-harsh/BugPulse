// Dashboard service – aggregation pipelines filtered by user's projects
import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import ErrorEvent from '../models/ErrorEvent.js';
import ApiError from '../utils/ApiError.js';

/** Helper to get array of project IDs owned by the user */
const getUserProjectIds = async (userId) => {
  const projects = await Project.find({ user: userId }).select('_id');
  return projects.map((p) => p._id);
};

/** Summary cards data */
export const getDashboardSummary = async (req, res) => {
  const userId = req.user.id;
  const projectIds = await getUserProjectIds(userId);

  const [projectCount, issueCount, eventCount, aiCount] = await Promise.all([
    Project.countDocuments({ user: userId }),
    Issue.countDocuments({ project: { $in: projectIds } }),
    ErrorEvent.countDocuments({ project: { $in: projectIds } }),
    // Count of AI analyses linked to issues owned by user
    Issue.countDocuments({ project: { $in: projectIds }, aiAnalysis: { $exists: true } }),
  ]);

  res.json({ success: true, data: { projectCount, issueCount, eventCount, aiCount } });
};

/** Errors over time – daily counts for last 30 days */
export const getErrorsOverTime = async (req, res) => {
  const userId = req.user.id;
  const projectIds = await getUserProjectIds(userId);

  const pipeline = [
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 30 },
  ];

  const results = await ErrorEvent.aggregate(pipeline);
  res.json({ success: true, data: results });
};

/** Severity distribution */
export const getSeverityDistribution = async (req, res) => {
  const userId = req.user.id;
  const projectIds = await getUserProjectIds(userId);

  const pipeline = [
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$severity',
        count: { $sum: 1 },
      },
    },
  ];

  const results = await Issue.aggregate(pipeline);
  res.json({ success: true, data: results });
};

/** Recent issues – latest 5 unresolved issues */
export const getRecentIssues = async (req, res) => {
  const userId = req.user.id;
  const projectIds = await getUserProjectIds(userId);

  const issues = await Issue.find({ project: { $in: projectIds } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('project', 'name');

  res.json({ success: true, data: issues });
};
