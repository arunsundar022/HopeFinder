const { createLogger, format, transports } = require('winston');

const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.timestamp(),
        format.printf(({ level, message, timestamp, stack, ...meta }) => {
          const base = `${timestamp} [${level}]: ${message}`;
          const metaString = Object.keys(meta).length
            ? ` ${JSON.stringify(meta)}`
            : '';
          return stack ? `${base} ${stack}${metaString}` : `${base}${metaString}`;
        })
      ),
    }),
  ],
});

module.exports = logger;

