import { Global, Module } from '@nestjs/common';

import { KafkaProducer } from './kafka.producer';
import { KafkaConsumer } from './kafka.consumer';
import { KafkaAdmin } from './kafka.admin';

@Global()
@Module({

  providers: [
    KafkaProducer,
    KafkaConsumer,
    KafkaAdmin,
  ],

  exports: [
    KafkaProducer,
    KafkaConsumer,
    KafkaAdmin,
  ],
})
export class KafkaModule {}
