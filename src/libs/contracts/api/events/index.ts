import { CloudEvent } from './cloud-event.base';
import { CardRequestedData } from './card-requested.event';
export type { CardProcessedEvent } from './card-processed.event';

export type CardRequestedEvent = CloudEvent<CardRequestedData>;