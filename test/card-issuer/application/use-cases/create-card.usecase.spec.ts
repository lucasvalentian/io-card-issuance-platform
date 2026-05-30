import { CreateCardUseCase } from 'src/apps/card-issuer/src/application/use-cases/create-card.usecase';
import { CardDomainService } from 'src/apps/card-issuer/src/domain/services/card-domain.service';
import { MetricsService } from 'src/libs/common/metrics/metrics.service';

describe('CreateCardUseCase', () => {
    let useCase: CreateCardUseCase;

    const mockCardProducer = {
        publish: jest.fn(),
    };

    const mockCardRepository = {
        existsByCustomerDocument: jest.fn(),
        save: jest.fn(),
    };

    const mockMetricsService = {
        incrementCardRequests: jest.fn(),
    };

    const mockCardDomainService = {
        canProcess: jest.fn(),
        markAsProcessed: jest.fn(),
        markAsFailed: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();

        useCase = new CreateCardUseCase(
            mockCardDomainService as unknown as CardDomainService,
            mockCardProducer as any,
            mockCardRepository as any,
            mockMetricsService as unknown as MetricsService,
        );
    });

    it('should create card request successfully', async () => {
        mockCardRepository.existsByCustomerDocument.mockResolvedValue(false);

        mockCardDomainService.canProcess.mockReturnValue(true);

        const input = {
            customer: {
                documentType: 'DNI',
                documentNumber: '12345678',
                fullName: 'Juan Perez',
                age: 30,
                email: 'juan@test.com',
            },
            product: {
                type: 'VISA',
                currency: 'PEN',
            },
        };

        const result = await useCase.execute(input);

        expect(result.requestId).toBeDefined();

        expect(result.status).toBe('PENDING');

        expect(
            mockMetricsService.incrementCardRequests,
        ).toHaveBeenCalledTimes(1);

        expect(
            mockCardRepository.existsByCustomerDocument,
        ).toHaveBeenCalledWith('12345678');

        expect(
            mockCardDomainService.markAsProcessed,
        ).toHaveBeenCalledTimes(1);

        expect(mockCardRepository.save).toHaveBeenCalledTimes(1);

        expect(mockCardProducer.publish).toHaveBeenCalledTimes(1);
    });

    it('should throw conflict exception when customer already has a card request', async () => {
        mockCardRepository.existsByCustomerDocument.mockResolvedValue(true);

        const input = {
            customer: {
                documentType: 'DNI',
                documentNumber: '12345678',
                fullName: 'Juan Perez',
                age: 30,
                email: 'juan@test.com',
            },
            product: {
                type: 'VISA',
                currency: 'PEN',
            },
        };

        await expect(
            useCase.execute(input),
        ).rejects.toThrow(
            'Customer already has a requested or issued card',
        );

        expect(
            mockCardRepository.existsByCustomerDocument,
        ).toHaveBeenCalledWith('12345678');

        expect(
            mockCardRepository.save,
        ).not.toHaveBeenCalled();

        expect(
            mockCardProducer.publish,
        ).not.toHaveBeenCalled();
    });
});