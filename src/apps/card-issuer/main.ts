import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(process.env.CARD_ISSUER_PORT ?? 3001);

  console.log(`Card Issuer running on port ${process.env.CARD_ISSUER_PORT ?? 3001}`);
}

bootstrap();