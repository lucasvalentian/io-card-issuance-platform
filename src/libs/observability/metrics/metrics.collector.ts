import { Injectable } from '@nestjs/common';
import { prometheusRegistry } from './prometheus.registry';

@Injectable()
export class MetricsCollector {
  async getMetrics(): Promise<string> {
    return prometheusRegistry.metrics();
  }
}