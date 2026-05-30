import { Injectable, Logger, Inject } from '@nestjs/common';
import { CardProcess } from '../../domain/entities/card-process.entity';
import { CardProcessDomainService } from '../../domain/services/card-process-domain.service';
import type { CardEventPublisherPort } from '../ports/card-event-publisher.port';
import type { CardRepositoryPort } from '../ports/card-repository.port';
import { MetricsService } from '@common/metrics/metrics.service';

export interface CardIssuedEventDto {
  requestId: string;
  cardId: string;
  cardNumber: string;
  cvv: string;
  expiry: string;
  status: string;
  retryCount: number;
}

@Injectable()
export class ProcessCardUseCase {
  private readonly logger = new Logger(ProcessCardUseCase.name);

  constructor(
    private readonly domain: CardProcessDomainService,
    @Inject('CardEventPublisherPort')
    private readonly publisher: CardEventPublisherPort,
    @Inject('CardRepositoryPort')
    private readonly cardRepository: CardRepositoryPort,
    private readonly metricsService: MetricsService,
  ) {}

  async execute(event: any): Promise<void> {
    const timer = this.metricsService.startProcessingTimer();
    try {
      const card = new CardProcess(
        event.data.requestId || event.data.id,
        'REQUESTED',
        0,
        event.data.forceError ?? false,
      );

      if (!this.domain.validateProcess(card)) {
        this.logger.error(`Invalid card request: ${card.requestId}`);
        await this.publisher.publishDlq(card, 'INVALID_REQUEST', event.data);
        timer();
        return;
      }

      while (card.retryCount <= 3) {
        try {
          card.markProcessing();
          await this.domain.simulateLatency();

          if (this.domain.shouldForceFailure(card)) {
            throw new Error('FORCED_ERROR');
          }

          if (this.domain.shouldFailRandomly()) {
            throw new Error('RANDOM_FAILURE');
          }

          const cardData = this.domain.generateCard();
          card.markIssued();

          const cardToSave = {
            requestId: card.requestId,
            cardId: cardData.cardId,
            cardNumber: cardData.cardNumber,
            cvv: cardData.cvv,
            expiry: cardData.expiry,
            status: card.status,
            retryCount: card.retryCount,
            createdAt: new Date().toISOString(),
          };

          await this.cardRepository.save(cardToSave);
          this.logger.log(`Card saved to DynamoDB: ${card.requestId}`);

          const response: CardIssuedEventDto = {
            requestId: card.requestId,
            cardId: cardData.cardId,
            cardNumber: cardData.cardNumber,
            cvv: cardData.cvv,
            expiry: cardData.expiry,
            status: card.status,
            retryCount: card.retryCount,
          };

          await this.publisher.publishIssued(response);
          this.logger.log(`Card issued successfully: ${card.requestId}`);
          this.metricsService.incrementIssuedCards();
          timer();
          return; // Exit successfully
          
        } catch (error: any) {
          card.incrementRetry();
          this.metricsService.incrementRetries();
          const reason = error.message || 'UNKNOWN_ERROR';
          this.logger.warn(`Card processing failed: ${card.requestId}, reason: ${reason}, retry: ${card.retryCount}`);

          if (card.canRetry()) {
            // Delay for 1s, 2s, 4s based on retryCount (1 => 1s, 2 => 2s, 3 => 4s)
            const delaySeconds = Math.pow(2, card.retryCount - 1);
            this.logger.log(`Retrying card: ${card.requestId}, attempt: ${card.retryCount}/3, waiting ${delaySeconds}s`);
            await new Promise(resolve => setTimeout(resolve, delaySeconds * 1000));
          } else {
            card.markFailed();
            this.logger.error(`Card processing failed after max retries: ${card.requestId}`);

            await this.cardRepository.save({
              requestId: card.requestId,
              status: card.status,
              retryCount: card.retryCount,
              createdAt: new Date().toISOString(),
            } as any);

            await this.publisher.publishDlq(card, reason, event.data);
            this.metricsService.incrementFailedCards();
            timer();
            return; // Exit after DLQ
          }
        }
      }
    } catch (error) {
      this.logger.error('Critical error in ProcessCardUseCase', error);
      timer();
      throw error;
    }
  }
}