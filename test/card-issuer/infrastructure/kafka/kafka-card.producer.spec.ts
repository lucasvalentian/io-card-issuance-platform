import { KafkaCardProducer } from 'src/apps/card-issuer/src/infrastructure/kafka/kafka-card.producer';

describe('KafkaCardProducer', () => {
  let producer: KafkaCardProducer;

  const mockKafkaProducer = {
    send: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    producer = new KafkaCardProducer(
      mockKafkaProducer as any,
    );
  });

  it('should publish card requested event', async () => {
    const event = {
      requestId: 'req-123',
    };

    await producer.publish(event as any);

    expect(
      mockKafkaProducer.send,
    ).toHaveBeenCalledTimes(1);

    expect(
      mockKafkaProducer.send,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        topic: 'io.card.requested.v1',
        message: expect.objectContaining({
          key: 'req-123',
          headers: {
            eventType: 'io.card.requested.v1',
          },
        }),
      }),
    );
  });
});