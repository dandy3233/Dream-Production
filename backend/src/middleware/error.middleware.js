import { logger } from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, next) => {
  logger.error(err.message, err.stack);
  const status = err.statusCode || 500;
  return sendError(res, err.message || 'Internal server error', status);
};
