import {
  ArgumentsHost,
  CallHandler,
  Catch,
  ExceptionFilter,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor
} from '@nestjs/common'
import type { Response } from 'express'
import { map } from 'rxjs/operators'
import { ApiError, ERR, newTraceId } from './api-error'

export interface Envelope<T> {
  code: number
  message: string
  data: T | null
  traceId: string
}

/**
 * 统一响应包：{ code, message, data, traceId }
 * 业务错误也走这个壳，只是 HTTP 状态码跟着业务码走。
 */
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): ReturnType<CallHandler['handle']> {
    const traceId = newTraceId()
    const res = context.switchToHttp().getResponse<Response>()
    res.setHeader('x-trace-id', traceId)
    return next.handle().pipe(
      map((data) => ({
        code: 0,
        message: 'ok',
        data: data ?? null,
        traceId
      }))
    )
  }
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const res = ctx.getResponse<Response>()
    const traceId = newTraceId()

    let status = 500
    let code: number = ERR.INTERNAL
    let message = '服务端异常'

    if (exception instanceof ApiError) {
      status = exception.status
      code = exception.code
      message = exception.message
    } else if (exception instanceof HttpException) {
      status = exception.getStatus()
      const body = exception.getResponse()
      const raw = typeof body === 'string' ? body : (body as { message?: string | string[] }).message
      message = Array.isArray(raw) ? raw.join('；') : raw ?? exception.message
      code = status === 404 ? ERR.NOT_FOUND : status === 401 ? ERR.UNAUTHORIZED : status === 403 ? ERR.FORBIDDEN : ERR.INVALID
    } else if (exception instanceof Error) {
      message = exception.message
    }

    res.setHeader('x-trace-id', traceId)
    res.status(status).json({ code, message, data: null, traceId } satisfies Envelope<null>)
  }
}
