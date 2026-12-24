import { INestApplication, Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { NextFunction, Request, Response } from 'express';
import { HttpExceptionFilter } from './common/http/http-exception.filter';
import { API_PREFIX, SWAGGER_PATH } from './routes';

export function setupApp(app: INestApplication) {
  const logger = new Logger('HTTP');
  app.enableShutdownHooks();
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          scriptSrc: ["'self'", "'unsafe-inline'"],
        },
      },
    }),
  );
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () =>
      logger.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`),
    );
    next();
  });
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((value) => value.trim());
  app.enableCors({ origin: origins, credentials: true });
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Music Collection API')
      .setDescription('Tài liệu API đang phát triển')
      .setVersion('0.1')
      .addCookieAuth('mcollection_session', { type: 'apiKey', in: 'cookie' }, 'mcollection_session')
      .build();
    SwaggerModule.setup(SWAGGER_PATH, app, SwaggerModule.createDocument(app, config));
  }
}
