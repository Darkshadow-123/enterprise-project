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

    const queues = ['post.events', 'user.profile.events'];
    for (const queue of queues) {
      await channel.assertQueue(queue, { durable: true });
      await channel.bindQueue(queue, 'social.events', queue.replace('.events', '.*'));
    }

    logger.info('Connected to RabbitMQ');
    connection.on('close', () => { logger.warn('RabbitMQ reconnecting...'); setTimeout(connectRabbitMQ, 5000); });
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export async function getChannel(): Promise<amqp.Channel> {
  if (!channel) throw new Error('RabbitMQ channel not available');
  return channel;
}
