import { CardProcess } from '../../domain/entities/card-process.entity';
import { CardIssuedEventDto } from '../dtos/card-issued-event.dto';

export interface CardEventPublisherPort {

  publishIssued(event: CardIssuedEventDto): Promise<void>;

  publishDlq(card: CardProcess, reason: string, originalPayload?: any): Promise<void>;
}