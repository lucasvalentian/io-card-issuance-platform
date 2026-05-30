import { CardProcessedEvent } from '@contracts/api/events';

export interface KafkaCardProcessedMessage {
  key: string;
  value: CardProcessedEvent;
}