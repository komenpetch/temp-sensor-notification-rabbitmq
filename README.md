# Temperature Sensor Notification System

A publish/subscribe messaging system using RabbitMQ for temperature sensor notifications.

This is an Assignment for the Software Architecture & Design Class

## Architecture

- **Publisher**: Sends temperature readings every 3 seconds
- **Exchange**: Fanout exchange named "notifications"
- **Subscribers**:
  - DisplayService: Displays temperature on screen
  - LogService: Saves temperature to log file

## Prerequisites

- Node.js (v14 or higher)
- Docker and Docker Compose

## Installation

1. Clone the repository
2. Install dependencies:
```bash
   npm install
```
3. Start RabbitMQ:
```bash
   docker-compose up -d
```

## Usage

### Start Publisher (Terminal 1)
```bash
npm run publisher
```

### Start DisplayService (Terminal 2)
```bash
npm run display
```

### Start LogService (Terminal 3)
```bash
npm run log
```

## RabbitMQ Management

Access the management UI at: http://localhost:15672
- Username: admin
- Password: 1234

## Message Format
```json
{
  "sensor_id": "s01",
  "temperature": 37.5,
  "timestamp": "2025-11-24T02:59:00.000Z"
}
```

## Stopping Services

Press `Ctrl+C` in each terminal to stop the services.