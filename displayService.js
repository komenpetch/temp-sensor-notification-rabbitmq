const amqp = require('amqplib/callback_api');

// Configuration
const RABBITMQ_URI = 'amqp://admin:1234@localhost:5672';
const EXCHANGE_NAME = 'notifications';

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

      console.log('✓ DisplayService started');
      console.log(`✓ Queue: ${q.queue}`);
      console.log(`✓ Waiting for temperature data...\n`);

      // Bind queue to exchange
      channel.bindQueue(q.queue, EXCHANGE_NAME, '');

      // Consume messages
      channel.consume(q.queue, (msg) => {
        if (msg !== null) {
          const data = JSON.parse(msg.content.toString());

          // Alert for high temperature for Optional
          // if (data.temperature > 40) {
          //  console.log('⚠️ HIGH TEMPERATURE ALERT!');
          // }
          
          // Display temperature with formatting
          console.log(`🌡️TEMPERATURE DISPLAY`);
          console.log(`Sensor ID:   ${data.sensor_id.padEnd(24)}║`);
          console.log(`Temperature: ${data.temperature}°C${' '.repeat(21)}║`);
          console.log(`Time:        ${new Date(data.timestamp).toLocaleTimeString().padEnd(24)}║`);
          console.log('\n');
        }
      }, {
        noAck: true
      });
    });
  });
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n✓ DisplayService shutting down...');
  process.exit(0);
});