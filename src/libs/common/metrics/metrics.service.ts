import {
    Injectable,
} from '@nestjs/common';

import {
    Counter,
    Histogram,
    Registry,
    collectDefaultMetrics,
} from 'prom-client';

import {
    METRICS,
} from './metrics.constants';

@Injectable()
export class MetricsService {

    private readonly registry =
        new Registry();

    private readonly cardRequestsTotal: Counter<string>;

    private readonly cardIssuedTotal: Counter<string>;

    private readonly cardFailedTotal: Counter<string>;

    private readonly cardRetryTotal: Counter<string>;

    private readonly cardProcessingDuration:
        Histogram<string>;

    constructor() {

        collectDefaultMetrics({
            register: this.registry,
        });

        this.cardRequestsTotal =
            new Counter({

                name:
                    METRICS.CARD_REQUESTS_TOTAL,

                help:
                    'Total card requests',

                registers: [
                    this.registry,
                ],
            });

        this.cardIssuedTotal =
            new Counter({

                name:
                    METRICS.CARD_ISSUED_TOTAL,

                help:
                    'Total issued cards',

                registers: [
                    this.registry,
                ],
            });

        this.cardFailedTotal =
            new Counter({

                name:
                    METRICS.CARD_FAILED_TOTAL,

                help:
                    'Total failed cards',

                registers: [
                    this.registry,
                ],
            });

        this.cardRetryTotal =
            new Counter({

                name:
                    METRICS.CARD_RETRY_TOTAL,

                help:
                    'Total retries',

                registers: [
                    this.registry,
                ],
            });

        this.cardProcessingDuration =
            new Histogram({

                name:
                    METRICS.CARD_PROCESSING_DURATION,

                help:
                    'Card processing duration',

                buckets: [
                    0.1,
                    0.3,
                    0.5,
                    1,
                    2,
                    5,
                ],

                registers: [
                    this.registry,
                ],
            });
    }

    incrementCardRequests() {

        this.cardRequestsTotal.inc();
    }

    incrementIssuedCards() {

        this.cardIssuedTotal.inc();
    }

    incrementFailedCards() {

        this.cardFailedTotal.inc();
    }

    incrementRetries() {

        this.cardRetryTotal.inc();
    }

    startProcessingTimer() {

        return this.cardProcessingDuration.startTimer();
    }

    async getMetrics(): Promise<string> {

        return this.registry.metrics();
    }
}