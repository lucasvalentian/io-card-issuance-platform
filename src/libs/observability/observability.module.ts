import { Module, MiddlewareConsumer } from '@nestjs/common';
import { TracerModule } from './tracing/tracer.module';
import { HealthModule } from './monitoring/health.module';
import { CorrelationIdMiddleware } from './logging/correlation-id.middleware';

@Module({
  imports: [TracerModule, HealthModule],
})
export class ObservabilityModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}