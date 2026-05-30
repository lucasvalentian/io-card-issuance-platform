import * as Joi from 'joi';

export const envValidationSchema = Joi.object({

    NODE_ENV: Joi.string()
        .valid('local', 'dev', 'qa', 'prod')
        .default('local'),

    APP_NAME: Joi.string()
        .default('io-card-issuance-platform'),
    CARD_ISSUER_PORT: Joi.number()
        .default(3001),

    CARD_PROCESSOR_PORT: Joi.number()
        .default(3002),

    KAFKA_BROKER: Joi.string()
        .required(),

    KAFKA_CLIENT_ID: Joi.string()
        .default('io-card-platform'),

    KAFKA_GROUP_ID: Joi.string()
        .default('card-processor-group'),

    KAFKA_TOPIC_CARD_REQUESTED: Joi.string()
        .required(),

    KAFKA_TOPIC_CARD_ISSUED: Joi.string()
        .required(),

    KAFKA_TOPIC_CARD_DLQ: Joi.string()
        .required(),

    AWS_REGION: Joi.string()
        .default('us-east-1'),

    DYNAMODB_ENDPOINT: Joi.string()
        .required(),

    DYNAMODB_TABLE_CARD_REQUESTS: Joi.string()
        .required(),

    MAX_RETRIES: Joi.number()
        .default(3),

    RETRY_DELAY_1: Joi.number()
        .default(1000),

    RETRY_DELAY_2: Joi.number()
        .default(2000),

    RETRY_DELAY_3: Joi.number()
        .default(4000),

});
