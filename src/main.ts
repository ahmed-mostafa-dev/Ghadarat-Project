import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule} from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
   app.use(helmet({
     crossOriginResourcePolicy: { policy: 'cross-origin' }
   }));
    app.enableCors({
      origin: process.env.FRONTEND_URL,   // http://localhost:3000
      credentials: true,                  // Allow credentials (cookies, authorization headers)
    });
    // Global validation pipe
    app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true, 
    transform: true,
  }))
    // Global serializer interceptor
    app.useGlobalInterceptors(new ClassSerializerInterceptor(
      app.get(Reflector)
    ))
  

  await app.listen(process.env.PORT ?? 2000);
}
bootstrap();
