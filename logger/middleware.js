
import { v4 as uuidv4 } from 'uuid';
import logger from './logger.js';

export const requestLogger = (req, res, next) => {
  const requestId = uuidv4();
  // The original test file used `createRequestLogger`, so we adapt it.
  // This assumes `logger.js` has a method to create a child logger.
  req.logger = logger.child({ requestId });
  req.logger.info(`Request received: ${req.method} ${req.url}`);
  next();
};

export const errorLogger = (err, req, res, next) => {
    req.logger.error('An unhandled error occurred', { error: err.message, stack: err.stack });
    res.status(500).send('Something went wrong!');
}
