import { Injectable, Inject, HttpException, HttpStatus } from '@nestjs/common';
import { CardDomainService } from '../../domain/services/card-domain.service';
import { CardRequest } from '../../domain/entities/card-request.entity';
import { Customer } from '../../domain/value-objects/customer.vo';
import { Product } from '../../domain/value-objects/product.vo';
import { RequestStatus } from '../../domain/value-objects/request-status.vo';
import type { CardProducerPort } from '../ports/card-producer.port';
import { CARD_PRODUCER_PORT } from '../ports/card-producer.token';
import type { CardRepositoryPort } from '../ports/card-repository.port';
import { MetricsService } from '@common/metrics/metrics.service';
import { randomUUID } from 'crypto';

@Injectable()
export class CreateCardUseCase {
  constructor(
    private readonly cardDomainService: CardDomainService,

    @Inject(CARD_PRODUCER_PORT)
    private readonly cardProducer: CardProducerPort,

    @Inject('CardRepositoryPort')
    private readonly cardRepository: CardRepositoryPort,

    private readonly metricsService: MetricsService,
  ) { }

  async execute(input: any): Promise<{ requestId: string; status: string }> {

    this.metricsService.incrementCardRequests();

    const exists = await this.cardRepository.existsByCustomerDocument(input.customer.documentNumber);
    if (exists) {
      throw new HttpException('Customer already has a requested or issued card', HttpStatus.CONFLICT);
    }

    const generatedRequestId = randomUUID();

    const customer = new Customer(
      input.customer.documentType,
      input.customer.documentNumber,
      input.customer.fullName,
      input.customer.age,
      input.customer.email,
    );

    const product = new Product(
      input.product.type,
      input.product.currency,
    );

    const request = new CardRequest(
      generatedRequestId,
      customer,
      product,
      RequestStatus.PENDING,
      0,
      input.forceError ?? false,
    );

    if (!this.cardDomainService.canProcess(request)) {
      this.cardDomainService.markAsFailed(request);
      await this.cardRepository.save(request);
      await this.cardProducer.publish(request);
      return { requestId: generatedRequestId, status: request.status.getValue() };
    }

    this.cardDomainService.markAsProcessed(request);
    await this.cardRepository.save(request);
    await this.cardProducer.publish(request);

    return { requestId: generatedRequestId, status: request.status.getValue() };
  }
}