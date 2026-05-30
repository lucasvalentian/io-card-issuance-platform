import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class TracerService {
  generateTraceId(): string {
    return randomUUID();
  }
}