import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class LoggerService {
  constructor(
    private readonly logger: PinoLogger,
  ) {}

  info(
    message: string,
    context?: Record<string, unknown>,
  ) {
    this.logger.info(
      {
        ...context,
      },
      message,
    );
  }

  error(
    message: string,
    trace?: Record<string, unknown>,
  ) {
    this.logger.error(
      {
        ...trace,
      },
      message,
    );
  }

  warn(
    message: string,
    context?: Record<string, unknown>,
  ) {
    this.logger.warn(
      {
        ...context,
      },
      message,
    );
  }

  debug(
    message: string,
    context?: Record<string, unknown>,
  ) {
    this.logger.debug(
      {
        ...context,
      },
      message,
    );
  }
}