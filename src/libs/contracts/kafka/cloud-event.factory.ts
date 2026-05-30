import { CloudEvent } from './cloud-event';

export class CloudEventFactory {

  static create<T>(params: {
    type: string;
    source: string;
    data: T;
    id: string | number;
  }): CloudEvent<T> {

    return {
      id: String(params.id),
      specversion: '1.0',
      source: params.source,
      type: params.type,
      time: new Date().toISOString(),
      data: params.data,
    };
  }
}