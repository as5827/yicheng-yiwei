import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'
import { AllExceptionsFilter, EnvelopeInterceptor } from './common/envelope'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true })

  // 统一前缀，与前端 services 里拼的路径一致
  app.setGlobalPrefix('api/v1')

  // DTO 校验：多余字段直接拒绝，类型按 DTO 转换
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false
    })
  )

  // 统一响应包 + 统一错误出口
  app.useGlobalInterceptors(new EnvelopeInterceptor())
  app.useGlobalFilters(new AllExceptionsFilter())

  const config = new DocumentBuilder()
    .setTitle('一城一味 API')
    .setDescription('河南地域文化小程序 Demo 接口。所有接口统一返回 { code, message, data, traceId }。')
    .setVersion('0.2.0')
    .addGlobalParameters({ name: 'x-guest-id', in: 'header', required: false, description: '游客标识' })
    .build()
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config))

  const port = Number(process.env.PORT ?? 3001)
  await app.listen(port, '127.0.0.1')
  // eslint-disable-next-line no-console
  console.log(`[ycyw-api] http://127.0.0.1:${port}/api/v1/health  ·  docs http://127.0.0.1:${port}/docs`)
}

void bootstrap()
