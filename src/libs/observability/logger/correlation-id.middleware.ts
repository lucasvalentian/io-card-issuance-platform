import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
    use(req: any, res: any, next: () => void) {
        const incomingCorrelationId =
            req.headers['x-correlation-id'];

        const correlationId =
            incomingCorrelationId || randomUUID();
        req.correlationId = correlationId;
        res.setHeader('x-correlation-id', correlationId);

        next();
    }
}