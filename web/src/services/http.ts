/**
 * HTTP 客户端。
 *
 * 约定：后端所有接口都返回 { code, message, data, traceId }，
 * code !== 0 一律抛 ApiError，页面只需要处理 ApiError。
 * 业务码与 HTTP 状态码是两套：HTTP 给网关/日志看，code 给业务看。
 */

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? '/api/v1'
const TIMEOUT = 15000
const GUEST_KEY = 'ycyw:guest-id'

export class ApiError extends Error {
  code: number
  traceId: string

  constructor(code: number, message: string, traceId = '') {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.traceId = traceId
  }
}

/**
 * 游客标识：真实项目里换成登录态。localStorage 在 file:// 下可能不可用，
 * 所以退化成内存里的一个 id，功能不受影响，只是刷新后会变。
 */
let memoryGuestId = ''
export function guestId(): string {
  if (memoryGuestId) return memoryGuestId
  try {
    const saved = localStorage.getItem(GUEST_KEY)
    if (saved) {
      memoryGuestId = saved
      return saved
    }
    const id = `g_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
    localStorage.setItem(GUEST_KEY, id)
    memoryGuestId = id
    return id
  } catch {
    memoryGuestId = memoryGuestId || `g_mem_${Math.random().toString(36).slice(2, 8)}`
    return memoryGuestId
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

interface RequestOptions {
  query?: Record<string, unknown>
  body?: unknown
  timeout?: number
}

function buildUrl(path: string, query?: Record<string, unknown>): string {
  const qs = new URLSearchParams()
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === '') continue
      qs.set(k, String(v))
    }
  }
  const s = qs.toString()
  return `${BASE}${path}${s ? `?${s}` : ''}`
}

export async function request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), opts.timeout ?? TIMEOUT)

  let res: Response
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method,
      headers: {
        'content-type': 'application/json',
        'x-guest-id': guestId()
      },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: controller.signal
    })
  } catch (e) {
    throw new ApiError(
      50001,
      e instanceof DOMException && e.name === 'AbortError' ? '请求超时，请稍后再试' : '连不上服务端，确认 API 已启动'
    )
  } finally {
    window.clearTimeout(timer)
  }

  let payload: { code?: number; message?: string; data?: T; traceId?: string } | null = null
  try {
    payload = await res.json()
  } catch {
    throw new ApiError(50001, `服务端返回了非 JSON 响应（HTTP ${res.status}）`)
  }

  if (!payload || payload.code !== 0) {
    throw new ApiError(
      payload?.code ?? res.status,
      payload?.message ?? `请求失败（HTTP ${res.status}）`,
      payload?.traceId ?? ''
    )
  }

  return payload.data as T
}

export const http = {
  get: <T>(path: string, query?: Record<string, unknown>) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
  del: <T>(path: string) => request<T>('DELETE', path)
}
