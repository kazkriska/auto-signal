
import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import logger from './logger.js';

const app = express();
const port = 3000;

// Middleware to add a request ID to each request
app.use((req, res, next) => {
  const requestId = uuidv4();
  req.logger = logger.createRequestLogger(requestId);
  req.logger.info(`Request received: ${req.method} ${req.url}`);
  next();
});

app.get('/', (req, res) => {
  req.logger.info('Processing request for / ');
  res.send('Hello World!');
});

app.get('/error', (req, res, next) => {
  req.logger.info('Processing request for /error');
  try {
    throw new Error('This is a simulated error');
  } catch (error) {
    req.logger.error('An error occurred', { error: error.message });
    next(error);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  req.logger.error('An unhandled error occurred', { error: err.message });
  res.status(500).send('Something went wrong!');
});

app.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
});
