export interface CardIssuedEventDto {
  requestId: string;
  cardId: string;
  cardNumber: string;
  cvv: string;
  expiry: string;
  status: string;
}