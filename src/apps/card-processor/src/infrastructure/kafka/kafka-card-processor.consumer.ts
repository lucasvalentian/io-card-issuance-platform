import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Kafka, Consumer } from 'kafkajs';
import { ProcessCardUseCase } from '../../application/use-cases/process-card.usecase';

@Injectable()
export class KafkaCardProcessorConsumer implements OnModuleInit {

  private readonly logger = new Logger(KafkaCardProcessorConsumer.name);
  private consumer: Consumer;

  constructor(
    private readonly useCase: ProcessCardUseCase,
  ) {
    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'card-processor',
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

    this.consumer = kafka.consumer({
      groupId: 'card-processor-group',
    });
  }

  async onModuleInit() {
    try {
      await this.consumer.connect();
      this.logger.log('Kafka Consumer connected');

      await this.consumer.subscribe({
        topic: 'io.card.requested.v1',
        fromBeginning: false,
      });

      await this.consumer.run({
        eachMessage: async ({ message }) => {
          try {
            const event = JSON.parse(
              message.value!.toString(),
            );

            await this.useCase.execute(event);
          } catch (error) {
            this.logger.error('Error processing message', error);
          }
        },
      });
    } catch (error) {
      this.logger.error('Error in Kafka Consumer', error);
      throw error;
    }
  }
}