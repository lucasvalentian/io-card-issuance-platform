export class Customer {
  constructor(
    public readonly documentType: DocumentType,
    public readonly documentNumber: string,
    public readonly fullName: string,
    public readonly age: number,
    public readonly email: string,
  ) {
    this.validate();
  }

  private validate() {
    this.validateDocumentType();
    this.validateDocumentNumber();
    this.validateEmail();
    this.validateAge();
  }

  private validateDocumentType() {
    if (this.documentType !== 'DNI') {
      throw new Error('DocumentType must be DNI');
    }
  }

  private validateDocumentNumber() {
    if (!/^\d{8}$/.test(this.documentNumber)) {
      throw new Error('Invalid DNI format');
    }
  }

  private validateEmail() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(this.email)) {
      throw new Error('Invalid email format');
    }
  }

  private validateAge() {
    if (this.age < 18) {
      throw new Error('Customer must be 18 or older');
    }
  }
}

export type DocumentType = 'DNI';