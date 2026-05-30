import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

/* APPLICATION */
import { ProcessCardUseCase } from './application/use-cases/process-card.usecase';
import { CardEventPublisherPort } from './application/ports/card-event-publisher.port';

/* DOMAIN */
import { CardProcessDomainService } from './domain/services/card-process-domain.service';

/* INFRASTRUCTURE */
import { KafkaCardProcessorConsumer } from './infrastructure/kafka/kafka-card-processor.consumer';
import { KafkaCardPublisher } from './infrastructure/kafka/kafka-card-publisher';
import { DynamodbCardRepository } from './infrastructure/repositories/dynamodb-card.repository';
import { KafkaModule } from '@common/kafka/kafka.module';
import { DynamoDbModule } from '@common/dynamodb/dynamodb.module';
import { MetricsModule } from '@common/metrics/metrics.module';
import configuration from '@common/config/configuration';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
        }),
        KafkaModule,
        DynamoDbModule,
        MetricsModule,
    ],
    providers: [
        CardProcessDomainService,
        ProcessCardUseCase,
        KafkaCardProcessorConsumer,
        KafkaCardPublisher,
        DynamodbCardRepository,
        {
            provide: 'CardEventPublisherPort',
            useClass: KafkaCardPublisher,
        },
        {
            provide: 'CardRepositoryPort',
            useClass: DynamodbCardRepository,
        },
    ],
})
export class AppModule { }