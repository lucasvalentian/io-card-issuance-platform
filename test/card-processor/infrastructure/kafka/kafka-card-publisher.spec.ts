import { KafkaCardPublisher } from 'src/apps/card-processor/src/infrastructure/kafka/kafka-card-publisher';

describe('KafkaCardPublisher', () => {
  let publisher: KafkaCardPublisher;

  const mockKafka = {
    send: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    publisher = new KafkaCardPublisher(mockKafka as any);
  });

  it('should publish issued event', async () => {
    const dto = {
      requestId: 'req-1',
      status: 'ISSUED',
      retryCount: 1,
    };

    await publisher.publishIssued(dto);

    expect(mockKafka.send).toHaveBeenCalledWith(
      expect.objectContaining({
        topic: 'io.cards.issued.v1',
        message: expect.objectContaining({
          key: 'req-1',
        }),
      }),
    );
  });

  it('should publish DLQ event', async () => {
    const card = {
      requestId: 'req-1',
      retryCount: 3,
    };

    await publisher.publishDlq(card as any, 'ERROR_TEST', {
      extra: true,
    });

    expect(mockKafka.send).toHaveBeenCalledWith(
      expect.objectContaining({
        topic: 'io.card.requested.v1.dlq',
        message: expect.objectContaining({
          key: 'req-1',
        }),
      }),
    );
  });
});