export const APP = {
    NAME: 'io-card-issuance-platform',
};

export const KAFKA_TOPICS = {
    CARD_REQUESTED: 'io.card.requested.v1',
    CARD_ISSUED: 'io.cards.issued.v1',
    CARD_DLQ: 'io.card.requested.v1.dlq',
};

export const KAFKA_GROUPS = {
    CARD_PROCESSOR: 'card-processor-group',
};

export const EVENT_TYPES = {
    CARD_REQUESTED: 'io.card.requested.v1',
    CARD_ISSUED: 'io.cards.issued.v1',
    CARD_DLQ: 'io.card.requested.v1.dlq',
};

export const CARD_STATUS = {
    PENDING: 'PENDING',
    ISSUED: 'ISSUED',
    FAILED: 'FAILED',
};

export const PRODUCT_TYPES = {
    VISA: 'VISA',
};

export const CURRENCIES = {
    PEN: 'PEN',
    USD: 'USD',
};

export const DOCUMENT_TYPES = {
    DNI: 'DNI',
};

export const RETRY_CONFIG = {
    MAX_RETRIES: 3,

    DELAYS: [
        1000,
        2000,
        4000,
    ],
};

export const DYNAMODB_TABLES = {
    CARD_REQUESTS: 'card_requests',
};

export const METRICS = {
    CARD_REQUESTS_TOTAL: 'card_requests_total',
    CARD_ISSUED_TOTAL: 'card_issued_total',
    CARD_FAILED_TOTAL: 'card_failed_total',
    CARD_RETRY_TOTAL: 'card_retry_total',
};

export const ERROR_CODES = {
    CARD_ALREADY_EXISTS: 'CARD_ALREADY_EXISTS',
    CARD_PROCESSING_ERROR: 'CARD_PROCESSING_ERROR',
    INVALID_DOCUMENT: 'INVALID_DOCUMENT',
    INVALID_CURRENCY: 'INVALID_CURRENCY',
};