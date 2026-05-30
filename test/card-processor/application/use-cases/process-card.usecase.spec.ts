import { ProcessCardUseCase } from 'src/apps/card-processor/src/application/use-cases/process-card.usecase';

describe('ProcessCardUseCase', () => {
  let useCase: ProcessCardUseCase;

  const mockDomain = {
    validateProcess: jest.fn(),
    simulateLatency: jest.fn().mockResolvedValue(undefined),
    shouldForceFailure: jest.fn(),
    shouldFailRandomly: jest.fn(),
    generateCard: jest.fn(),
  };

  const mockPublisher = {
    publishIssued: jest.fn(),
    publishDlq: jest.fn(),
  };

  const mockRepository = {
    save: jest.fn(),
  };

  const mockMetrics = {
    startProcessingTimer: jest.fn().mockReturnValue(jest.fn()),
    incrementIssuedCards: jest.fn(),
    incrementFailedCards: jest.fn(),
    incrementRetries: jest.fn(),
  };

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    useCase = new ProcessCardUseCase(
      mockDomain as any,
      mockPublisher as any,
      mockRepository as any,
      mockMetrics as any,
    );

    // reemplazar logger interno
    (useCase as any).logger = mockLogger;
  });

  /**
   * 1. INVALID REQUEST → DLQ
   */
  it('should send event to DLQ when validation fails', async () => {
    const timerMock = jest.fn();
    mockMetrics.startProcessingTimer.mockReturnValue(timerMock);

    mockDomain.validateProcess.mockReturnValue(false);

    const event = {
      data: {
        id: 'req-1',
      },
    };

    await useCase.execute(event);

    expect(mockDomain.validateProcess).toHaveBeenCalled();
    expect(mockPublisher.publishDlq).toHaveBeenCalled();
    expect(mockRepository.save).not.toHaveBeenCalled();
    expect(timerMock).toHaveBeenCalled();
  });

  /**
   * 2. SUCCESS PATH
   */
  it('should process card successfully and publish issued event', async () => {
    const timerMock = jest.fn();
    mockMetrics.startProcessingTimer.mockReturnValue(timerMock);

    mockDomain.validateProcess.mockReturnValue(true);
    mockDomain.shouldForceFailure.mockReturnValue(false);
    mockDomain.shouldFailRandomly.mockReturnValue(false);

    mockDomain.generateCard.mockReturnValue({
      cardId: 'card-1',
      cardNumber: '4111111111111111',
      cvv: '123',
      expiry: '12/30',
    });

    const event = {
      data: {
        requestId: 'req-1',
      },
    };

    await useCase.execute(event);

    expect(mockRepository.save).toHaveBeenCalledTimes(1);
    expect(mockPublisher.publishIssued).toHaveBeenCalledTimes(1);
    expect(mockMetrics.incrementIssuedCards).toHaveBeenCalledTimes(1);
    expect(timerMock).toHaveBeenCalled();
  });

  /**
   * 3. MAX RETRIES → DLQ
   */
  it('should send to DLQ after max retries', async () => {
    const timerMock = jest.fn();
    mockMetrics.startProcessingTimer.mockReturnValue(timerMock);

    mockDomain.validateProcess.mockReturnValue(true);

    // fuerza error siempre
    mockDomain.shouldForceFailure.mockReturnValue(true);
    mockDomain.shouldFailRandomly.mockReturnValue(false);

    const event = {
      data: {
        requestId: 'req-1',
      },
    };

    await useCase.execute(event);

    expect(mockPublisher.publishDlq).toHaveBeenCalled();
    expect(mockMetrics.incrementFailedCards).toHaveBeenCalled();
    expect(timerMock).toHaveBeenCalled();
  });

  /**
   * 4. RANDOM FAILURE (retries)
   */
  it('should increment retries when processing fails', async () => {
    const timerMock = jest.fn();
    mockMetrics.startProcessingTimer.mockReturnValue(timerMock);

    mockDomain.validateProcess.mockReturnValue(true);

    // simula fallo random
    mockDomain.shouldForceFailure.mockReturnValue(false);
    mockDomain.shouldFailRandomly.mockReturnValue(true);

    const event = {
      data: {
        requestId: 'req-1',
      },
    };

    await useCase.execute(event);

    expect(mockMetrics.incrementRetries).toHaveBeenCalled();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});