import { DynamodbCardRepository } from 'src/apps/card-processor/src/infrastructure/repositories/dynamodb-card.repository';

describe('DynamodbCardRepository', () => {
  let repository: DynamodbCardRepository;

  const mockSend = jest.fn();

  const mockDynamo = {
    getDocumentClient: jest.fn().mockReturnValue({
      send: mockSend,
    }),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    repository = new DynamodbCardRepository(
      mockDynamo as any,
    );
  });

  it('should save issued card', async () => {
    mockSend.mockResolvedValue({});

    const card = {
      requestId: 'req-1',
      cardId: 'card-1',
      cardNumber: '4111111111111111',
      cvv: '123',
      expiry: '12/30',
      status: 'ISSUED',
      retryCount: 0,
      createdAt: new Date().toISOString(),
    };

    await repository.save(card as any);

    expect(mockSend).toHaveBeenCalledTimes(1);

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          TableName: 'card_requests',
        }),
      }),
    );
  });

  it('should throw error when dynamodb fails', async () => {
    mockSend.mockRejectedValue(new Error('DDB ERROR'));

    const card = {
      requestId: 'req-1',
      cardId: 'card-1',
      cardNumber: '4111111111111111',
      cvv: '123',
      expiry: '12/30',
      status: 'ISSUED',
      retryCount: 0,
      createdAt: new Date().toISOString(),
    };

    await expect(repository.save(card as any)).rejects.toThrow(
      'DDB ERROR',
    );
  });
});