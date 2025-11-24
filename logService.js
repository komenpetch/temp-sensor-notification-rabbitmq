const amqp = require('amqplib/callback_api');
const fs = require('fs');
const path = require('path');

// Configuration
const RABBITMQ_URI = 'amqp://admin:1234@localhost:5672';
const EXCHANGE_NAME = 'notifications';
const LOG_FILE = 'temperature_log.txt';

// Ensure log file exists
const logPath = path.join(__dirname, LOG_FILE);
if (!fs.existsSync(logPath)) {
  fs.writeFileSync(logPath, '# Temperature Sensor Log\n');
  fs.appendFileSync(logPath, `# Started at: ${new Date().toISOString()}\n\n`);
}

// Function to write log entry
function writeLog(data) {
  const logEntry = `[${data.timestamp}] Sensor: ${data.sensor_id} | Temperature: ${data.temperature}°C\n`;
  fs.appendFileSync(logPath, logEntry);
  console.log(`✓ Logged: ${data.sensor_id} - ${data.temperature}°C at ${new Date(data.timestamp).toLocaleTimeString()}`);
}

// Connect to RabbitMQ
amqp.connect(RABBITMQ_URI, (error0, connection) => {
  if (error0) {
    console.error('Failed to connect to RabbitMQ:', error0);
    throw error0;
  }

  connection.createChannel((error1, channel) => {
    if (error1) {
      console.error('Failed to create channel:', error1);
      throw error1;
    }

    // Declare fanout exchange
    channel.assertExchange(EXCHANGE_NAME, 'fanout', {
      durable: false
    });

    // Create an exclusive queue (auto-generated name)
    channel.assertQueue('', {
      exclusive: true
    }, (error2, q) => {
      if (error2) {
        console.error('Failed to create queue:', error2);
        throw error2;
      }

      console.log('✓ LogService started');
      console.log(`✓ Queue: ${q.queue}`);
      console.log(`✓ Logging to: ${LOG_FILE}`);
      console.log(`✓ Waiting for temperature data...\n`);

      // Bind queue to exchange
      channel.bindQueue(q.queue, EXCHANGE_NAME, '');

      // Consume messages
      channel.consume(q.queue, (msg) => {
        if (msg !== null) {
          const data = JSON.parse(msg.content.toString());
          writeLog(data);
        }
      }, {
        noAck: true
      });
    });
  });
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n✓ LogService shutting down...');
  console.log(`✓ Log file saved: ${LOG_FILE}`);
  process.exit(0);
});