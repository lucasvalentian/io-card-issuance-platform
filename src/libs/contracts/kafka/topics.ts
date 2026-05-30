export const KafkaTopics = {
  CARD_REQUESTED: 'io.card.requested.v1',
  CARD_PROCESSED: 'io.card.processed.v1',
  CARD_FAILED: 'io.card.failed.v1',
} as const;

export type KafkaTopic =
  (typeof KafkaTopics)[keyof typeof KafkaTopics];