import { Injectable } from '@nestjs/common';
import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { DynamoDbService } from '@common/dynamodb/dynamodb.service';
import { CardRepositoryPort } from '../../application/ports/card-repository.port';
import { CardRequest } from '../../domain/entities/card-request.entity';
import { DYNAMODB_TABLES } from '@common/dynamodb/dynamodb.constants';

@Injectable()
export class DynamoDbCardRepository implements CardRepositoryPort {

    constructor(
        private readonly dynamo: DynamoDbService,
    ) { }

    async save(card: CardRequest): Promise<void> {
        await this.dynamo
            .getDocumentClient()
            .send(
                new PutCommand({
                    TableName: DYNAMODB_TABLES.CARD_REQUESTS,
                    Item: {
                        requestId: card.requestId,
                        documentNumber: card.customer.documentNumber,
                        documentType: card.customer.documentType,
                        fullName: card.customer.fullName,
                        email: card.customer.email,
                        status: card.status.getValue(),
                        createdAt: new Date().toISOString(),
                    },
                }),
            );
    }

    async existsByCustomerDocument(documentNumber: string): Promise<boolean> {
        const result = await this.dynamo
            .getDocumentClient()
            .send(
                new QueryCommand({
                    TableName: DYNAMODB_TABLES.CARD_REQUESTS,
                    IndexName: 'documentNumber-index',
                    KeyConditionExpression: 'documentNumber = :doc',
                    ExpressionAttributeValues: {
                        ':doc': documentNumber,
                    },
                    Limit: 1,
                }),
            );
        
        return (result.Items?.length ?? 0) > 0;
    }
}