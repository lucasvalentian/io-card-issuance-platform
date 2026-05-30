import { Registry, collectDefaultMetrics } from 'prom-client';

export const prometheusRegistry = new Registry();

collectDefaultMetrics({ register: prometheusRegistry });