import * as dashboardService from '../services/dashboard.service.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getSummary = asyncHandler(async (req, res) => {
  await dashboardService.getDashboardSummary(req, res);
});

export const getErrorsOverTime = asyncHandler(async (req, res) => {
  await dashboardService.getErrorsOverTime(req, res);
});

export const getSeverityDistribution = asyncHandler(async (req, res) => {
  await dashboardService.getSeverityDistribution(req, res);
});

export const getRecentIssues = asyncHandler(async (req, res) => {
  await dashboardService.getRecentIssues(req, res);
});
