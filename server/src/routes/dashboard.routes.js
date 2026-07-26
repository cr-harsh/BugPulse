import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// All dashboard routes are protected
router.use(protect);

router.get('/summary', dashboardController.getSummary);
router.get('/errors-over-time', dashboardController.getErrorsOverTime);
router.get('/severity-distribution', dashboardController.getSeverityDistribution);
router.get('/recent-issues', dashboardController.getRecentIssues);

export default router;
