import { Injectable, Logger } from '@nestjs/common';

import {
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';

import {
  DynamoDBDocumentClient,
} from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoDbService {

  private readonly logger = new Logger(DynamoDbService.name);

  private readonly client: DynamoDBClient;

  private readonly documentClient: DynamoDBDocumentClient;

  constructor() {

    const isLocal = process.env.NODE_ENV === 'local';

    this.client = new DynamoDBClient({

      region: process.env.AWS_REGION,

      endpoint: process.env.DYNAMODB_ENDPOINT,

      ...(isLocal && {
        credentials: {
          accessKeyId: 'local',
          secretAccessKey: 'local',
        },
      }),

    });

    this.documentClient = DynamoDBDocumentClient.from(this.client);

    this.logger.log('DynamoDB client initialized');
  }

  getClient(): DynamoDBClient {
    return this.client;
  }

  getDocumentClient(): DynamoDBDocumentClient {
    return this.documentClient;
  }
}
