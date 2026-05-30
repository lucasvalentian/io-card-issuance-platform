export class CVV {
  private constructor(private readonly value: string) {}

  static create(value: string): CVV {
    if (!/^\d{3}$/.test(value)) {
      throw new Error('Invalid CVV');
    }

    return new CVV(value);
  }

  getValue(): string {
    return this.value;
  }
}