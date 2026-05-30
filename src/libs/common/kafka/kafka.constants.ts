export const KAFKA_TOPICS = {
  CARD_REQUESTED: 'io.card.requested.v1',

  CARD_ISSUED: 'io.cards.issued.v1',

  CARD_DLQ: 'io.card.requested.v1.dlq',
};

export const KAFKA_GROUPS = {
  CARD_PROCESSOR: 'card-processor-group',
};

export const RETRY_CONFIG = {

  MAX_RETRIES: 3,

  DELAYS: [
    1000,
    2000,
    4000,
  ],
};