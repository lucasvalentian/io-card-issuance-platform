export class ExpirationDate {
  private constructor(private readonly value: string) {}

  static create(value: string): ExpirationDate {
    if (!/^\d{2}\/\d{2}$/.test(value)) {
      throw new Error('Invalid expiration date');
    }

    return new ExpirationDate(value);
  }

  getValue(): string {
    return this.value;
  }
}