import { Injectable } from '@nestjs/common';
import { KafkaProducer } from '@common/kafka/kafka.producer';
import { CardProducerPort } from '../../application/ports/card-producer.port';
import { CardRequest } from '../../domain/entities/card-request.entity';
import { CloudEventFactory } from '@contracts/kafka/cloud-event.factory';

@Injectable()
export class KafkaCardProducer implements CardProducerPort {

  constructor(
    private readonly kafkaProducer: KafkaProducer,
  ) {}

  async publish(event: CardRequest): Promise<void> {

    const cloudEvent = CloudEventFactory.create<CardRequest>({
      id: event.requestId,
      type: 'io.card.requested.v1',
      source: 'card-issuer',
      data: event,
    });

    await this.kafkaProducer.send({
      topic: 'io.card.requested.v1',
      message: {
        key: event.requestId,
        value: cloudEvent,
        headers: {
          eventType: 'io.card.requested.v1',
        },
      },
    });
  }
}