import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

import {
  Consumer,
  EachMessagePayload,
  Kafka,
} from 'kafkajs';

import {
  KafkaProducer,
} from './kafka.producer';

import {
  KAFKA_GROUPS,
  KAFKA_TOPICS,
  RETRY_CONFIG,
} from './kafka.constants';

@Injectable()
export class KafkaConsumer
  implements OnModuleInit, OnModuleDestroy {

  private readonly logger = new Logger(KafkaConsumer.name);

  private readonly kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,
    brokers: [process.env.KAFKA_BROKER!],
    connectionTimeout: 10000,
    requestTimeout: 30000,
    retry: {
      initialRetryTime: 100,
      retries: 8,
      multiplier: 2,
      maxRetryTime: 30000,
    },
  });

  private readonly consumer: Consumer =
    this.kafka.consumer({
      groupId: KAFKA_GROUPS.CARD_PROCESSOR,
    });

  constructor(
    private readonly kafkaProducer: KafkaProducer,
  ) { }

  async onModuleInit() {

    while (true) {

      try {

        await this.consumer.connect();

        this.logger.log(
          'Kafka Consumer connected',
        );

        break;

      } catch (error) {

        this.logger.warn(
          'Kafka not ready. Retrying in 5 seconds...',
        );

        await this.sleep(5000);
      }
    }
  }

  async onModuleDestroy() {

    await this.consumer.disconnect();

    this.logger.log('Kafka Consumer disconnected');
  }

  async subscribe(
    topic: string,
    handler: (message: any) => Promise<void>,
  ) {

    await this.consumer.subscribe({
      topic,
      fromBeginning: false,
    });

    await this.consumer.run({

      eachMessage: async (
        payload: EachMessagePayload,
      ) => {

        const rawMessage =
          payload.message.value?.toString();

        if (!rawMessage) {
          return;
        }

        const event = JSON.parse(rawMessage);

        this.logger.log(
          `Message received -> topic: ${topic}`,
        );

        await this.processMessage(
          event,
          handler,
        );
      },
    });
  }

  private async processMessage(
    event: any,
    handler: (message: any) => Promise<void>,
  ) {

    let retryCount =
      event?.data?.retryCount || 0;

    while (
      retryCount <
      RETRY_CONFIG.MAX_RETRIES
    ) {

      try {

        await handler(event);

        this.logger.log(
          `Message processed successfully`,
        );

        return;

      } catch (error) {

        retryCount++;

        this.logger.error(
          `Processing failed - retry ${retryCount}`,
          error instanceof Error
            ? error.stack
            : String(error),
        );

        if (
          retryCount >=
          RETRY_CONFIG.MAX_RETRIES
        ) {

          await this.sendToDlq(
            event,
            error,
            retryCount,
          );

          return;
        }

        const delay =
          RETRY_CONFIG.DELAYS[
          retryCount - 1
          ];

        await this.sleep(delay);
      }
    }
  }

  private async sendToDlq(
    event: any,
    error: unknown,
    retryCount: number,
  ) {
    const dlqEvent = {
      ...event,
      type: KAFKA_TOPICS.CARD_DLQ,
      data: {
        ...event.data,
        status: 'FAILED',
        retryCount,
        error: {
          message:
            error instanceof Error
              ? error.message
              : 'Unknown error',
        },
      },
    };

    await this.kafkaProducer.send({
      topic: KAFKA_TOPICS.CARD_DLQ,
      message: dlqEvent,
    });

    this.logger.error('Message sent to DLQ');
  }

  private sleep(
    ms: number,
  ): Promise<void> {

    return new Promise(
      (resolve) =>
        setTimeout(resolve, ms),
    );
  }
}