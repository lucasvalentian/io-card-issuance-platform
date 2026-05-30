export class CardNumber {
  private constructor(private readonly value: string) {}

  static create(value: string): CardNumber {
    if (!/^\d{16}$/.test(value)) {
      throw new Error('Invalid card number');
    }

    return new CardNumber(value);
  }

  getValue(): string {
    return this.value;
  }
}