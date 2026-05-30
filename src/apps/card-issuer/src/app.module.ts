import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { CardController } from './interfaces/http/card.controller';

import { CreateCardUseCase } from './application/use-cases/create-card.usecase';
import { CardDomainService } from './domain/services/card-domain.service';

import { KafkaCardProducer } from './infrastructure/kafka/kafka-card.producer';
import { KafkaModule } from '@common/kafka/kafka.module';
import { DynamoDbModule } from '@common/dynamodb/dynamodb.module';
import { MetricsModule } from '@common/metrics/metrics.module';
import { DynamoDbCardRepository } from './infrastructure/repositories/dynamodb-card.repository';

import { envValidationSchema } from '@common/config/env.validation';
import { CARD_PRODUCER_PORT } from './application/ports/card-producer.token';
import configuration from '@common/config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      load: [configuration],
    }),
    KafkaModule,
    DynamoDbModule,
    MetricsModule,
  ],

  controllers: [CardController],

  providers: [
    CreateCardUseCase,
    CardDomainService,

    KafkaCardProducer,
    DynamoDbCardRepository,

    {
      provide: 'CardProducerPort',
      useClass: KafkaCardProducer,
    },
    {
      provide: CARD_PRODUCER_PORT,
      useClass: KafkaCardProducer,
    },
    {
      provide: 'CardRepositoryPort',
      useClass: DynamoDbCardRepository,
    }

  ],
})
export class AppModule { }