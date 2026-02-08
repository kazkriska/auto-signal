import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// Define log colors
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white'
};

winston.addColors(colors);

// Define the console log format
const consoleFormat = winston.format.printf(({ timestamp, level, message }) => {
  return `[${timestamp}] [${level}] ${message}`;
});

// Create the logger
const logger = winston.createLogger({
  level: 'debug',
  levels,
  transports: [
    // Console transport
    new winston.transports.Console({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.colorize({ all: true }),
        consoleFormat
      )
    }),
    // Daily rotate file transport
    new DailyRotateFile({
      level: 'debug',
      filename: path.join(__dirname, 'logs', 'app-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    })
  ]
});

// Define the log events
const logEvents = {
  APP_START: 'APP_START',
  BROADCAST_INITIATED: 'BROADCAST_INITIATED',
  BROADCAST_SUCCESS: 'BROADCAST_SUCCESS',
  BROADCAST_FAIL: 'BROADCAST_FAIL',
  GROUP_FETCH_SUCCESS: 'GROUP_FETCH_SUCCESS',
  GROUP_FETCH_FAIL: 'GROUP_FETCH_FAIL',
  LEAD_IDENTIFIED: 'LEAD_IDENTIFIED',
  CRM_SESSION_START: 'CRM_SESSION_START',
  CRM_SESSION_END: 'CRM_SESSION_END',
  CRM_SESSION_ABANDONED: 'CRM_SESSION_ABANDONED',
  CRM_MESSAGE_RECEIVED: 'CRM_MESSAGE_RECEIVED',
  CRM_MESSAGE_SENT: 'CRM_MESSAGE_SENT',
  CRM_STAGE_CHANGE: 'CRM_STAGE_CHANGE',
  DB_READ_SUCCESS: 'DB_READ_SUCCESS',
  DB_READ_FAIL: 'DB_READ_FAIL',
  DB_WRITE_SUCCESS: 'DB_WRITE_SUCCESS',
  DB_WRITE_FAIL: 'DB_WRITE_FAIL'
};


logger.logEvents = logEvents;
logger.createRequestLogger = (requestId) => {
  return logger.child({ requestId });
};

export default logger;