import { CardProcess } from '../../domain/entities/card-process.entity';

export interface IssuedCard {
  requestId: string;
  cardId: string;
  cardNumber: string;
  cvv: string;
  expiry: string;
  status: string;
  retryCount: number;
  createdAt: string;
}

export interface CardRepositoryPort {
  save(card: IssuedCard): Promise<void>;
}
