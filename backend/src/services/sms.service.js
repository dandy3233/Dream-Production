import { logger } from '../utils/logger.js';

export const sendSMS = async ({ to, message }) => {
  logger.info(`[SMS MOCK] To: ${to} | Message: ${message}`);
  return { mocked: true, to, message };
};
