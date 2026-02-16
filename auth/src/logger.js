const winston = require('winston');
const Transport = require('winston-transport');
const net = require('net');

// Define a custom Winston transport for sending logs to Logstash or Fluentd
class LogstashTransport extends Transport {
  constructor(opts) {
    super(opts);
    this.client = new net.Socket();
    this.client.connect(5000, 'localhost');  // Port 5000 for Logstash, change to 24224 for Fluentd
  }

  log(info, callback) {
    setImmediate(() => this.emit('logged', info));
    this.client.write(JSON.stringify(info) + '\n');  // Send logs as JSON
    callback();
  }
}

// Set up Winston logger with custom transport
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new LogstashTransport(),  // Send logs to Logstash/Fluentd
  ],
});

// Log a test message
logger.info('This is a test log message from OpenTelemetry Node.js app');

// Graceful shutdown handling for OpenTelemetry SDK
process.on('SIGTERM', () => {
  sdk.shutdown().then(() => console.log('OpenTelemetry SDK shut down'));
});

module.exports = logger;  // Export the logger if you want to use it elsewhere
