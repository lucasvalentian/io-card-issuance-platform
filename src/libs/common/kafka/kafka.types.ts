export interface KafkaMessage<T> {
  key?: string;
  value: T;
  headers?: Record<string, string>;
}

export interface KafkaPublishParams<T> {
  topic: string;
  message: KafkaMessage<T>;
}