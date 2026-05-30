import { DynamoDbCardRepository } from 'src/apps/card-issuer/src/infrastructure/repositories/dynamodb-card.repository';

describe('DynamoDbCardRepository', () => {
    let repository: DynamoDbCardRepository;

    const mockSend = jest.fn();

    const mockDynamoDbService = {
        getDocumentClient: jest.fn().mockReturnValue({
            send: mockSend,
        }),
    };

    beforeEach(() => {
        jest.clearAllMocks();

        repository = new DynamoDbCardRepository(
            mockDynamoDbService as any,
        );
    });

    describe('save', () => {
        it('should save card request', async () => {
            mockSend.mockResolvedValue({});

            const cardRequest = {
                requestId: 'req-123',
                customer: {
                    documentNumber: '12345678',
                    documentType: 'DNI',
                    fullName: 'Juan Perez',
                    email: 'juan@test.com',
                },
                status: {
                    getValue: jest.fn().mockReturnValue('PROCESSED'),
                },
            };

            await repository.save(cardRequest as any);

            expect(
                mockDynamoDbService.getDocumentClient,
            ).toHaveBeenCalled();

            expect(
                mockSend,
            ).toHaveBeenCalledTimes(1);
        });
    });

    describe('existsByCustomerDocument', () => {
        it('should return true when document exists', async () => {
            mockSend.mockResolvedValue({
                Items: [
                    {
                        documentNumber: '12345678',
                    },
                ],
            });

            const result =
                await repository.existsByCustomerDocument(
                    '12345678',
                );

            expect(result).toBe(true);

            expect(
                mockSend,
            ).toHaveBeenCalledTimes(1);
        });

        it('should return false when document does not exist', async () => {
            mockSend.mockResolvedValue({
                Items: [],
            });

            const result =
                await repository.existsByCustomerDocument(
                    '12345678',
                );

            expect(result).toBe(false);

            expect(
                mockSend,
            ).toHaveBeenCalledTimes(1);
        });
    });
});