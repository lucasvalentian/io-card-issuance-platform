export class RequestStatus {
  private constructor(private readonly value: StatusValue) {}

  static readonly PENDING = new RequestStatus('PENDING');
  static readonly PROCESSED = new RequestStatus('PROCESSED');
  static readonly FAILED = new RequestStatus('FAILED');

  static from(value: string): RequestStatus {
    switch (value) {
      case 'PENDING':
        return RequestStatus.PENDING;
      case 'PROCESSED':
        return RequestStatus.PROCESSED;
      case 'FAILED':
        return RequestStatus.FAILED;
      default:
        throw new Error(`Invalid status: ${value}`);
    }
  }

  equals(status: RequestStatus): boolean {
    return this.value === status.getValue();
  }

  getValue(): StatusValue {
    return this.value;
  }
}

export type StatusValue = 'PENDING' | 'PROCESSED' | 'FAILED';