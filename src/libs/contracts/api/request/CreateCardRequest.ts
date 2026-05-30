export interface CreateCardRequest {
  customerId: string;
  cardType: 'VISA' | 'MASTERCARD';
  limit: number;
}