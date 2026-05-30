import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  await app.listen(process.env.CARD_PROCESSOR_PORT ?? 3002);

  console.log(`Card Processor running (Kafka Worker + HTTP Metrics) on port ${process.env.CARD_PROCESSOR_PORT ?? 3002}`);
}

bootstrap();