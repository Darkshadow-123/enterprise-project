import amqp from 'amqplib';
import { config } from '../config';
import { logger } from './logger';

let connection: amqp.Connection | null = null;
let channel: amqp.Channel | null = null;

export async function connectRabbitMQ(): Promise<void> {
  try {
    connection = await amqp.connect(config.rabbitmqUrl);
    channel = await connection.createChannel();
    
    await channel.assertExchange('social.events', 'topic', { durable: true });
    
    await channel.assertQueue('auth.user.events', { durable: true });
    await channel.bindQueue('auth.user.events', 'social.events', 'user.*');
    
    logger.info('Connected to RabbitMQ');
    
    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed. Reconnecting...');
      setTimeout(connectRabbitMQ, 5000);
    });
    
    connection.on('error', (err) => {
      logger.error('RabbitMQ connection error:', err);
    });
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export async function publishEvent(routingKey: string, data: any): Promise<void> {
  if (!channel) {
    throw new Error('RabbitMQ channel not available');
  }
  
  channel.publish(
    'social.events',
    routingKey,
    Buffer.from(JSON.stringify(data)),
    { persistent: true }
  );
}

export async function getChannel(): Promise<amqp.Channel> {
  if (!channel) {
    throw new Error('RabbitMQ channel not available');
  }
  return channel;
}

export async function closeRabbitMQ(): Promise<void> {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (error) {
    logger.error('Error closing RabbitMQ connection:', error);
  }
}
