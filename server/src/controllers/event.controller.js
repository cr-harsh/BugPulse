import * as eventService from '../services/event.service.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const ingestEvent = asyncHandler(async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey) {
    throw new ApiError(401, 'Authentication failed — x-api-key header missing');
  }

  // Basic validation that payload exists and has something we can work with
  if (!req.body || (req.body.message === undefined && req.body.errorType === undefined)) {
    throw new ApiError(400, 'Invalid payload — message or errorType is required');
  }

  const result = await eventService.processIngestedEvent(
    apiKey,
    req.body,
    req.headers['user-agent']
  );

  res.status(201).json({
    success: true,
    data: result,
  });
});
