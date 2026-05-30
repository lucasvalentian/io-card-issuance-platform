import { Injectable, Logger } from '@nestjs/common';
import { DynamoDbService } from '@common/dynamodb/dynamodb.service';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import type { CardRepositoryPort, IssuedCard } from '../../application/ports/card-repository.port';

const DYNAMODB_TABLES = {
  CARD_REQUESTS: 'card_requests',
};

@Injectable()
export class DynamodbCardRepository implements CardRepositoryPort {
  private readonly logger = new Logger(DynamodbCardRepository.name);

  constructor(
    private readonly dynamo: DynamoDbService,
  ) {}

  async save(card: IssuedCard): Promise<void> {
    try {
      await this.dynamo
        .getDocumentClient()
        .send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.CARD_REQUESTS,
            Item: {
              requestId: card.requestId,
              cardId: card.cardId,
              cardNumber: card.cardNumber,
              cvv: card.cvv,
              expiry: card.expiry,
              status: card.status,
              retryCount: card.retryCount,
              createdAt: card.createdAt,
            },
          }),
        );

      this.logger.log(`Card saved successfully: ${card.requestId}`);
    } catch (error) {
      this.logger.error(`Error saving card: ${card.requestId}`, error);
      throw error;
    }
  }
}
