export class Product {
  constructor(
    public readonly type: ProductType,
    public readonly currency: Currency,
  ) {
    this.validate();
  }

  private validate() {
    if (this.type !== 'VISA') {
      throw new Error('Only VISA cards are allowed');
    }

    if (!['PEN', 'USD'].includes(this.currency)) {
      throw new Error('Currency must be PEN or USD');
    }
  }
}

export type ProductType = 'VISA';
export type Currency = 'PEN' | 'USD';