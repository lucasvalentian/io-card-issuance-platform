export type CardStatus =
  | 'REQUESTED'
  | 'PROCESSING'
  | 'ISSUED'
  | 'FAILED';

export class CardProcess {

  constructor(
    public readonly requestId: string,
    public status: CardStatus,
    public retryCount: number = 0,
    public forceError: boolean = false,
  ) {}

  markProcessing(): void {
    this.status = 'PROCESSING';
  }

  markIssued(): void {
    this.status = 'ISSUED';
  }

  markFailed(): void {
    this.status = 'FAILED';
  }

  canRetry(maxRetries = 3): boolean {
    return this.retryCount < maxRetries;
  }

  incrementRetry(): void {
    this.retryCount++;
  }
}