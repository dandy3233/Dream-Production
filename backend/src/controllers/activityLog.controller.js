import { fetchActivityLogs } from '../services/activityLog.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listActivityLogs = async (req, res, next) => {
  try {
    const { module, action, limit } = req.query;
    const logs = await fetchActivityLogs({ module, action, limit });
    return sendSuccess(res, logs);
  } catch (err) {
    next(err);
  }
};
