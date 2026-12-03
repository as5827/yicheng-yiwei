/**
 * 业务错误。与前端 ApiError 对应：code 分段见 ERR。
 * 全项目只有这一处定义业务码，前端按 code 做兜底，不解析 message。
 */
export const ERR = {
  UNAUTHORIZED: 40101,
  FORBIDDEN: 40301,
  NOT_FOUND: 40401,
  INVALID: 42201,
  RATE_LIMITED: 42901,
  INTERNAL: 50001,
  AI_DEGRADED: 50301
} as const

export class ApiError extends Error {
  readonly code: number
  readonly status: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = statusOf(code)
  }
}

/** 业务码 → HTTP 状态码，保持 REST 语义又不丢业务码 */
function statusOf(code: number): number {
  switch (code) {
    case ERR.UNAUTHORIZED:
      return 401
    case ERR.FORBIDDEN:
      return 403
    case ERR.NOT_FOUND:
      return 404
    case ERR.INVALID:
      return 422
    case ERR.RATE_LIMITED:
      return 429
    case ERR.AI_DEGRADED:
      return 503
    default:
      return code >= 50000 ? 500 : 400
  }
}

export function newTraceId(): string {
  return Math.random().toString(16).slice(2, 10)
}
