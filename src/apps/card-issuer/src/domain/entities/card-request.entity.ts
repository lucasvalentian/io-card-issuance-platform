import { Customer } from '../value-objects/customer.vo';
import { Product } from '../value-objects/product.vo';
import { RequestStatus } from '../value-objects/request-status.vo';

export class CardRequest {
  constructor(
    public readonly requestId: string,
    public readonly customer: Customer,
    public readonly product: Product,
    public status: RequestStatus,
    public retryCount: number,
    public forceError: boolean,
  ) {}

  markAsProcessed() {
    this.status = RequestStatus.PROCESSED;
  }

  markAsFailed() {
    this.status = RequestStatus.FAILED;
  }

  canProcess(): boolean {
    return this.status === RequestStatus.PENDING && !this.forceError;
  }
}