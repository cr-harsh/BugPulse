import asyncHandler from '../utils/asyncHandler.js';
import * as issueService from '../services/issue.service.js';

export const getIssues = asyncHandler(async (req, res) => {
  await issueService.listIssues(req, res);
});

export const getIssueById = asyncHandler(async (req, res) => {
  await issueService.getIssue(req, res);
});

export const patchIssueStatus = asyncHandler(async (req, res) => {
  await issueService.updateIssueStatus(req, res);
});

export const getIssueEvents = asyncHandler(async (req, res) => {
  await issueService.getRecentEvents(req, res);
});

export const postIssueAIAnalysis = asyncHandler(async (req, res) => {
  await issueService.triggerAIAnalysis(req, res);
});
