import { Injectable } from '@nestjs/common';
import { KafkaProducer } from '@common/kafka/kafka.producer';
import { CardEventPublisherPort } from '../../application/ports/card-event-publisher.port';
import { CardProcess } from '../../domain/entities/card-process.entity';
import { CloudEventFactory } from '@contracts/kafka/cloud-event.factory';

@Injectable()
export class KafkaCardPublisher implements CardEventPublisherPort {

  constructor(
    private readonly kafka: KafkaProducer,
  ) {}

  async publishIssued(eventDto: any): Promise<void> {

    const event = CloudEventFactory.create({
      id: eventDto.requestId,
      type: 'io.cards.issued.v1',
      source: 'card-processor',
      data: {
        requestId: eventDto.requestId,
        status: eventDto.status,
        retryCount: eventDto.retryCount,
      },
    });

    await this.kafka.send({
      topic: 'io.cards.issued.v1',
      message: {
        key: eventDto.requestId,
        value: event,
      },
    });
  }

  async publishDlq(card: CardProcess, reason: string, originalPayload?: any): Promise<void> {

    const event = CloudEventFactory.create({
      id: card.requestId,
      type: 'io.card.requested.v1.dlq',
      source: 'card-processor',
      data: {
        requestId: card.requestId,
        status: 'FAILED',
        reason,
        retryCount: card.retryCount,
        maxRetries: 3,
        originalPayload: originalPayload || {},
      },
    });

    await this.kafka.send({
      topic: 'io.card.requested.v1.dlq',
      message: {
        key: card.requestId,
        value: event,
      },
    });
  }
}