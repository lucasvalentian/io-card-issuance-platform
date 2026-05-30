import { CardRequestedEvent } from '@contracts/api/events';

export interface KafkaCardRequestedMessage {
  key: string;
  value: CardRequestedEvent;
}