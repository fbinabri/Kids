import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: '*' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Swagger setup with no-cache headers
  const swaggerPath = 'api-docs';

  app.use(`/${swaggerPath}`, (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  const config = new DocumentBuilder()
    .setTitle('BuddyBot API')
    .setDescription('API for BuddyBot - Kids AI Voice Companion')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'BuddyBot API',
    customfavIcon: 'https://cdn-icons-png.flaticon.com/512/4712/4712109.png',
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info { margin: 30px 0; }
      .swagger-ui .info .title { color: #2d3748; font-size: 2rem; }
      .swagger-ui .info .description { color: #4a5568; font-size: 1rem; }
      .swagger-ui .opblock-tag { color: #2d3748; font-size: 1.1rem; border-bottom: 1px solid #e2e8f0; }
      .swagger-ui .opblock.opblock-post { border-color: #38a169; background: rgba(56, 161, 105, 0.05); }
      .swagger-ui .opblock.opblock-get { border-color: #3182ce; background: rgba(49, 130, 206, 0.05); }
      .swagger-ui .opblock.opblock-patch { border-color: #d69e2e; background: rgba(214, 158, 46, 0.05); }
      .swagger-ui .btn.execute { background-color: #4299e1; border-color: #4299e1; }
      .swagger-ui .btn.execute:hover { background-color: #3182ce; }
      body { background: #f7fafc; }
    `,
  });

  await app.listen(3000);
  logger.log('BuddyBot API running on port 3000');
  logger.log(`API docs at http://localhost:3000/${swaggerPath}`);
}
bootstrap();
