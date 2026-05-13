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
    await channel.assertQueue('post.events', { durable: true });
    await channel.bindQueue('post.events', 'social.events', 'post.*');
    logger.info('Connected to RabbitMQ');
    connection.on('close', () => { logger.warn('RabbitMQ reconnecting...'); setTimeout(connectRabbitMQ, 5000); });
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export async function publishEvent(routingKey: string, data: any): Promise<void> {
  if (!channel) throw new Error('RabbitMQ channel not available');
  channel.publish('social.events', routingKey, Buffer.from(JSON.stringify(data)), { persistent: true });
}
