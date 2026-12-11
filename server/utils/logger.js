const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message }) => {
    return `[${timestamp}] [${level}]: ${message}`;
  })
);

const logger = winston.createLogger({
  level: 'info',
  format: logFormat,
  transports: [
    // Log everything to the Console
    new winston.transports.Console(),
    
    // Log only errors to a file
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    
    // Log everything to a combined file
    new winston.transports.File({ filename: path.join(logDir, 'combined.log') })
  ],
});

// Create a stream object for Morgan to write into Winston
logger.stream = {
  write: (message) => {
    logger.info(message.trim());
  },
};

module.exports = logger;