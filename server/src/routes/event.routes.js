import { Router } from 'express';
import * as eventController from '../controllers/event.controller.js';

const router = Router();

// Ingestion is a public route, authenticated via x-api-key header in the controller
router.post('/', eventController.ingestEvent);

export default router;
