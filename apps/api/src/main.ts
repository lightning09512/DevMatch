import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('IT Internship & Skill Matching API')
    .setDescription(
      'API nền tảng kết nối thực tập và gợi ý việc làm CNTT dựa trên kỹ thuật khớp kỹ năng',
    )
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`API đang chạy tại http://localhost:${port}/api (Swagger: /docs)`);
}

bootstrap().catch((error) => {
  console.error('Lỗi khởi động API:', error);
  process.exit(1);
});
