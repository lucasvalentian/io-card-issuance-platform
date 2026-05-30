import { CardRequest } from '../entities/card-request.entity';

export class CardDomainService {

  canProcess(request: CardRequest): boolean {
    return request.canProcess();
  }

  markAsProcessed(request: CardRequest): void {
    request.markAsProcessed();
  }

  markAsFailed(request: CardRequest): void {
    request.markAsFailed();
  }
}