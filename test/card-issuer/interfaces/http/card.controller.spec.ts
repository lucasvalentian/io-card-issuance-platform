import { CardController } from 'src/apps/card-issuer/src/interfaces/http/card.controller';
import { CreateCardUseCase } from 'src/apps/card-issuer/src/application/use-cases/create-card.usecase';

describe('CardController', () => {
    let controller: CardController;

    const mockCreateCardUseCase = {
        execute: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();

        controller = new CardController(
            mockCreateCardUseCase as unknown as CreateCardUseCase,
        );
    });

    it('should call use case with request body', async () => {
        const body = {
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

        mockCreateCardUseCase.execute.mockResolvedValue({
            requestId: 'req-123',
            status: 'PROCESSED',
        });

        await controller.create(body as any);

        expect(
            mockCreateCardUseCase.execute,
        ).toHaveBeenCalledWith(body);
    });

    it('should return use case response', async () => {
        const body = {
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

        const expectedResponse = {
            requestId: 'req-123',
            status: 'PROCESSED',
        };

        mockCreateCardUseCase.execute.mockResolvedValue(
            expectedResponse,
        );

        const result = await controller.create(
            body as any,
        );

        expect(result).toEqual(
            expectedResponse,
        );
    });
});