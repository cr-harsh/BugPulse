import { Router } from 'express';
import * as issueController from '../controllers/issue.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// All issue routes are protected
router.use(protect);

// List issues with filters/pagination
router.get('/', issueController.getIssues);

// Get single issue details
router.get('/:id', issueController.getIssueById);

// Update issue status (resolve/reopen)
router.patch('/:id/status', issueController.patchIssueStatus);

// Get recent events for an issue
router.get('/:id/events', issueController.getIssueEvents);

// Trigger AI analysis for an issue
router.post('/:id/ai-analysis', issueController.postIssueAIAnalysis);

export default router;
