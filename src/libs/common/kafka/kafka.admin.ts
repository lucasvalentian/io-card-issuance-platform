import {
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';

import {
  Admin,
  Kafka,
} from 'kafkajs';

import {
  KAFKA_TOPICS,
} from './kafka.constants';

@Injectable()
export class KafkaAdmin
  implements OnModuleInit {

  private readonly logger = new Logger(KafkaAdmin.name);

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

  private readonly admin: Admin =
    this.kafka.admin();

  async onModuleInit() {

    await this.admin.connect();

    await this.createTopics();

    this.logger.log('Kafka Admin initialized');
  }

  private async createTopics() {

    await this.admin.createTopics({

      waitForLeaders: true,

      topics: [

        {
          topic: KAFKA_TOPICS.CARD_REQUESTED,
          numPartitions: 1,
          replicationFactor: 1,
        },

        {
          topic: KAFKA_TOPICS.CARD_ISSUED,
          numPartitions: 1,
          replicationFactor: 1,
        },

        {
          topic: KAFKA_TOPICS.CARD_DLQ,
          numPartitions: 1,
          replicationFactor: 1,
        },

      ],
    });

    this.logger.log('Kafka topics created');
  }
}