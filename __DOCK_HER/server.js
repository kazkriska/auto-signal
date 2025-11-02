
import express from 'express';
import logger from '../logger/logger.js';
import { requestLogger, errorLogger } from '../logger/middleware.js';
import dataRouter from '../data/router.js';

const app = express();
const port = process.env.PORT || 3000;

// Apply core middlewares
app.use(express.json());
app.use(requestLogger);

// Register API routes
app.use('/api', dataRouter);

// Health check route
app.get('/', (req, res) => {
  req.logger.info('Health check successful');
  res.send('Auto-Signal server is running!');
});

// Apply error handling middleware as the last one
app.use(errorLogger);

app.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
});
