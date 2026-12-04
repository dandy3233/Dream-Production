import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const list = errors.array();
    logger.warn('Validation failed:', JSON.stringify(list));
    return sendError(res, list.map((e) => e.msg).join(', '), 422, list);
  }
  next();
};
