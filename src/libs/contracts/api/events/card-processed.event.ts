import { CloudEvent } from './cloud-event.base';

export interface CardProcessedData {
  requestId: string;
  cardId: string;
  status: 'ISSUED' | 'FAILED';
  reason?: string;
  processedAt: string;
}

export type CardProcessedEvent = CloudEvent<CardProcessedData>;