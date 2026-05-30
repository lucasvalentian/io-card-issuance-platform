export interface IssuedCard {

  requestId: string;

  cardId: string;

  cardNumber: string;

  cvv: string;

  expiry: string;

  status: string;

  retryCount: number;
}

export abstract class CardIssuedRepositoryPort {

  abstract save(
    card: IssuedCard,
  ): Promise<void>;
}