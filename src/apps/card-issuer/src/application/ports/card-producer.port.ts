import { CardRequest } from '../../domain/entities/card-request.entity';

export interface CardProducerPort {
  publish(event: CardRequest): Promise<void>;
}