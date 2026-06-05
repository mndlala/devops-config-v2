import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // ◄ NEW: Enable Cross-Origin Resource Sharing (CORS) for local Swagger client requests
  app.enableCors({
    origin: '*', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Cross-Resource Validation Pipe Setup
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Strips out any properties not explicitly defined in the DTO
      forbidNonWhitelisted: true, // Throws an error if unknown properties are passed
      transform: true,            // Automatically coerces route parameters and payloads to their specified TS types
    }),
  );

  // API Documentation Setup (OpenAPI / Swagger)
  const config = new DocumentBuilder()
    .setTitle('DevOps Infrastructure & Security Compliance Engine')
    .setDescription('Enterprise API platform managing continuous configuration validation, IaC scanner matrix, and compliance gates.')
    .setVersion('2.0.0')
    .addServer('http://localhost:3000')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter your system JWT access token',
        in: 'header',
      },
      'JWT-auth', // Authentication identifier referenced by controllers
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`🚀 Compliance engine running on: http://localhost:${port}`);
  logger.log(`📄 Interactive API documentation available at: http://localhost:${port}/api/docs`);
}
bootstrap();