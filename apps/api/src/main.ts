import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SWAGGER_PATH } from './routes';
import { setupApp } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  setupApp(app);
  const server = await app.listen(Number(process.env.PORT ?? 3001), '0.0.0.0');
  if (process.env.NODE_ENV !== 'production') {
    const address = server.address();
    const port =
      typeof address === 'object' && address ? address.port : Number(process.env.PORT ?? 3001);
    new Logger('Bootstrap').log(`Swagger: http://localhost:${port}/${SWAGGER_PATH}`);
  }
}
void bootstrap();
