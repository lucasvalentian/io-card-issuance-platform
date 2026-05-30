export interface CreateCardResponse {
  cardId: string;
  cardNumber: string;
  status: 'CREATED' | 'PENDING';
}