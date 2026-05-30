export interface CloudEvent<T> {
  id: string;
  specversion: '1.0';
  source: string;
  type: string;
  time: string;
  data: T;
}