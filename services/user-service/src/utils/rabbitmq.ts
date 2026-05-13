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
    await channel.assertQueue('user.profile.events', { durable: true });
    await channel.bindQueue('user.profile.events', 'social.events', 'user.*');
    logger.info('Connected to RabbitMQ');
    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed. Reconnecting...');
      setTimeout(connectRabbitMQ, 5000);
    });
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export async function publishEvent(routingKey: string, data: any): Promise<void> {
  if (!channel) throw new Error('RabbitMQ channel not available');
  channel.publish('social.events', routingKey, Buffer.from(JSON.stringify(data)), { persistent: true });
}

export async function consumeEvent(queue: string, handler: (msg: any) => Promise<void>): Promise<void> {
  if (!channel) throw new Error('RabbitMQ channel not available');
  await channel.consume(queue, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString());
        await handler(data);
        channel?.ack(msg);
      } catch (error) {
        logger.error('Error processing message:', error);
        channel?.nack(msg, false, true);
      }
    }
  });
}
