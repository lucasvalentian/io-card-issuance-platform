import { Controller } from '@nestjs/common';
import { KafkaCardProcessorConsumer } from '../../infrastructure/kafka/kafka-card-processor.consumer';

@Controller()
export class CardConsumer {

  constructor(
    private readonly kafkaConsumer: KafkaCardProcessorConsumer,
  ) {}
}