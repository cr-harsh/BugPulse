import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

/**
 * Middleware to check if the route parameter 'id' is a valid MongoDB ObjectId.
 */
export const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (id && !mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, 'Invalid MongoDB ID format'));
  }
  next();
};
