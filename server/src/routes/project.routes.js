import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateObjectId } from '../middleware/validateObjectId.middleware.js';

const router = Router();

// All project routes require JWT authentication
router.use(protect);

router
  .route('/')
  .get(projectController.getProjects)
  .post(projectController.createProject);

router
  .route('/:id')
  .get(validateObjectId, projectController.getProjectById)
  .put(validateObjectId, projectController.updateProject)
  .delete(validateObjectId, projectController.deleteProject);

router.post('/:id/regenerate-key', validateObjectId, projectController.regenerateApiKey);

export default router;
