import { Injectable } from '@nestjs/common';
import { CardProcess } from '../entities/card-process.entity';

@Injectable()
export class CardProcessDomainService {

  validateProcess(card: CardProcess): boolean {
    return !!card.requestId;
  }

  shouldForceFailure(card: CardProcess): boolean {
    return card.forceError === true;
  }

  shouldFailRandomly(): boolean {
    return Math.random() < 0.3;
  }

  simulateLatency(): Promise<void> {
    const delay = 200 + Math.random() * 300;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  generateCard() {
    return {
      cardId: this.generateCardId(),
      cardNumber: this.generateCardNumber(),
      cvv: this.generateCvv(),
      expiry: this.generateExpiry(),
    };
  }

  private generateCardId(): string {
    return crypto.randomUUID();
  }

  private generateCardNumber(): string {
    let number = '';
    for (let i = 0; i < 16; i++) {
      number += Math.floor(Math.random() * 10);
    }
    return number;
  }

  private generateCvv(): string {
    return Math.floor(100 + Math.random() * 900).toString();
  }

  private generateExpiry(): string {
    const now = new Date();
    return `${now.getMonth() + 1}/${now.getFullYear() + 3}`;
  }
}
