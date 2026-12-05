import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({
    origin: config.get<string>('CLIENT_ORIGIN') || 'http://localhost:5173',
    credentials: true,
  });
  app.enableShutdownHooks();

  const port = config.get<string>('PORT');
  await app.listen(port ? Number(port) : 3000);
}
void bootstrap();
