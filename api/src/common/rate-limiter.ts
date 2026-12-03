import { ApiError, ERR } from './api-error'

/**
 * 进程内滑动窗口限流。单机演示够用；
 * 上多实例或需要跨进程时换成 Redis + 令牌桶。
 */
export class RateLimiter {
  private hits = new Map<string, number[]>()

  check(key: string, limit: number, windowMs: number): void {
    const now = Date.now()
    const rows = (this.hits.get(key) ?? []).filter((t) => now - t < windowMs)
    if (rows.length >= limit) {
      this.hits.set(key, rows)
      const wait = Math.ceil((windowMs - (now - rows[0])) / 1000)
      throw new ApiError(ERR.RATE_LIMITED, `提问太快了，${wait} 秒后再试`)
    }
    rows.push(now)
    this.hits.set(key, rows)
  }
}
