import { CardRequest } from '../../domain/entities/card-request.entity';

export interface CardRepositoryPort {
  save(request: CardRequest): Promise<void>;
  existsByCustomerDocument(documentNumber: string): Promise<boolean>;
}