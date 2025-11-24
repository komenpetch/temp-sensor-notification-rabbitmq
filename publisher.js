const amqp = require('amqplib/callback_api');

// Configuration
const RABBITMQ_URI = 'amqp://admin:1234@localhost:5672';
const EXCHANGE_NAME = 'notifications';
const SENSOR_ID = 's01';
const INTERVAL_MS = 3000; // 3 seconds

// Function to generate random temperature
function getRandomTemperature() {
  return (Math.random() * 7 + 35).toFixed(1);
}

// Function to create sensor message
function createSensorMessage() {
  return {
    sensor_id: SENSOR_ID,
    temperature: parseFloat(getRandomTemperature()),
    timestamp: new Date().toISOString()
  };
}

// Connect to RabbitMQ and setup publisher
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

    console.log(`✓ Publisher started`);
    console.log(`✓ Exchange: ${EXCHANGE_NAME} (fanout)`);
    console.log(`✓ Sending temperature data every ${INTERVAL_MS/1000} seconds...\n`);

    // Send messages periodically
    setInterval(() => {
      const message = createSensorMessage();
      const messageBuffer = Buffer.from(JSON.stringify(message));
      
      channel.publish(EXCHANGE_NAME, '', messageBuffer);
      
      console.log(`[${new Date().toLocaleTimeString()}] Sent:`, message);
    }, INTERVAL_MS);
  });
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n✓ Publisher shutting down...');
  process.exit(0);
});