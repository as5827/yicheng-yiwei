/**
 * 离线演示用的「假后端」。
 *
 * 只在 VITE_EMBEDDED=1 的构建里安装（见 main.ts），装到手机上后不依赖任何服务：
 * 它把 fetch 拦截下来，按 /api/v1 的路由在本地算一遍，返回和后端一模一样的响应包。
 *
 * 这样做的好处：services / stores / 页面一行都不用改，HTTP 层（响应包、错误码、
 * ApiError）依然被真实地跑一遍；换成真接口时只要不装这个拦截器。
 *
 * 正式版本请删除 web/src/embedded/ 整个目录。
 */
import {
  articles,
  attractions,
  categories,
  cities,
  knowledge,
  offScopeKeywords,
  routes
} from './demo-data'

const BASE = '/api/v1'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const rid = () => Math.random().toString(16).slice(2, 10)

type Payload = { code: number; message: string; data: unknown; traceId: string }

const ok = (data: unknown): Payload => ({ code: 0, message: 'ok', data, traceId: rid() })
const fail = (code: number, message: string): Payload => ({ code, message, data: null, traceId: rid() })

/* ------------------------------- 本地存储 ------------------------------- */

const K_COLLECTIONS = 'ycyw:demo:collections'
const K_HISTORY = 'ycyw:demo:history'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

/* --------------------------------- 路由 --------------------------------- */

interface Ctx {
  method: string
  segments: string[]
  query: URLSearchParams
  body: Record<string, unknown>
}

const toListItem = (a: (typeof articles)[number]) => {
  const { body, quote, tips, source, reviewedAt, ...rest } = a
  void body
  void quote
  void tips
  void source
  void reviewedAt
  return rest
}

let conversationSeq = 0
let chatHits: number[] = []

function retrieve(question: string, cityId: number | null) {
  const q = question.toLowerCase()
  return knowledge
    .filter((k) => k.cityId === null || k.cityId === cityId)
    .map((k) => {
      let score = 0
      for (const kw of k.keywords) {
        if (q.includes(kw.toLowerCase())) score += kw.length >= 2 ? 2 : 1
      }
      if (q.includes(k.title.slice(0, 3))) score += 1
      return { k, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.k)
}

function route(ctx: Ctx): { status: number; payload: Payload } {
  const { method, segments: s, query, body } = ctx
  const p = '/' + s.join('/')

  // 健康检查
  if (method === 'GET' && p === '/health') {
    return { status: 200, payload: ok({ status: 'ok', name: '一城一味 API（离线演示）', version: '0.2.0' }) }
  }

  // 城市
  if (method === 'GET' && p === '/cities') {
    return { status: 200, payload: ok(cities.filter((c) => c.enabled)) }
  }
  if (method === 'GET' && s.length === 3 && s[0] === 'cities' && s[2] === 'spots') {
    const id = Number(s[1])
    const city = cities.find((c) => c.id === id)
    if (!city) return { status: 404, payload: fail(40401, '城市不存在或未开放') }
    return {
      status: 200,
      payload: ok({
        attractions: attractions.filter((a) => a.cityId === id).sort((a, b) => a.order - b.order),
        route: routes.find((r) => r.cityId === id) ?? null
      })
    }
  }
  if (method === 'POST' && p === '/location/resolve-city') {
    const lat = Number(body.latitude)
    const lng = Number(body.longitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { status: 422, payload: fail(42201, '经纬度参数不合法') }
    let best: { city: (typeof cities)[number]; d: number } | null = null
    for (const c of cities) {
      const d = Math.hypot(c.center.lat - lat, c.center.lng - lng)
      if (!best || d < best.d) best = { city: c, d }
    }
    if (best && best.d < 0.9) {
      return {
        status: 200,
        payload: ok({ province: '河南省', cityId: best.city.id, cityName: best.city.name, resolved: true, source: 'location' })
      }
    }
    return { status: 200, payload: ok({ province: '河南省外', cityId: null, cityName: null, resolved: false, source: 'location' }) }
  }

  // 分类与内容
  if (method === 'GET' && p === '/categories') {
    return { status: 200, payload: ok(categories) }
  }
  if (method === 'GET' && p === '/cultures') {
    const page = Math.max(1, Number(query.get('page') ?? 1))
    const pageSize = Math.min(50, Math.max(1, Number(query.get('pageSize') ?? 20)))
    const cityId = query.get('cityId')
    const categoryId = query.get('categoryId')
    const keyword = query.get('keyword')

    let rows = articles.slice()
    if (cityId !== null && cityId !== '') rows = rows.filter((a) => a.cityId === null || a.cityId === Number(cityId))
    if (categoryId) rows = rows.filter((a) => a.categoryId === categoryId)
    if (keyword) rows = rows.filter((a) => (a.title + a.excerpt + a.tag).includes(keyword))

    rows.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
    const start = (page - 1) * pageSize
    return {
      status: 200,
      payload: ok({ page, pageSize, total: rows.length, list: rows.slice(start, start + pageSize).map(toListItem) })
    }
  }
  if (method === 'GET' && s.length === 2 && s[0] === 'cultures') {
    const hit = articles.find((a) => a.id === s[1])
    if (!hit) return { status: 404, payload: fail(40401, '内容不存在或已下线') }
    return { status: 200, payload: ok(hit) }
  }
  if (method === 'GET' && p === '/overview') {
    const cityId = Number(query.get('cityId') ?? 1)
    return {
      status: 200,
      payload: ok({
        articles: articles.filter((a) => a.cityId === null || a.cityId === cityId).length,
        attractions: attractions.filter((x) => x.cityId === cityId).length,
        routes: routes.filter((r) => r.cityId === cityId).length
      })
    }
  }

  // 问答
  if (method === 'POST' && p === '/ai/chat') {
    const now = Date.now()
    chatHits = chatHits.filter((t) => now - t < 60_000)
    if (chatHits.length >= 5) return { status: 429, payload: fail(42901, '提问太快了，歇一下再问') }
    chatHits.push(now)

    const question = String(body.question ?? '').trim()
    if (!question) return { status: 422, payload: fail(42201, '问题不能为空') }
    if (question.length > 200) return { status: 422, payload: fail(42201, '问题太长了，尽量控制在 200 字以内') }

    const conversationId = `demo_${++conversationSeq}`
    const off = offScopeKeywords.find((w) => question.includes(w))
    if (off) {
      return {
        status: 200,
        payload: ok({
          conversationId,
          answer: `资料里只收了河南的内容，「${off}」不在范围内，我不做跨省对比。如果你想了解河南本地的对应内容，我可以接着查。`,
          sources: [],
          state: 'offscope',
          debug: { hits: 0, ms: 0 }
        })
      }
    }

    const chunks = retrieve(question, body.cityId === undefined || body.cityId === null ? null : Number(body.cityId))
    if (!chunks.length) {
      return {
        status: 200,
        payload: ok({
          conversationId,
          answer: '这个问题我目前的资料里没有收录，先不乱讲。可以换个更具体的问法，比如某一座城市、某一项非遗或某件器物。',
          sources: [],
          state: 'low',
          debug: { hits: 0, ms: 0 }
        })
      }
    }

    return {
      status: 200,
      payload: ok({
        conversationId,
        answer:
          `按现有资料，${chunks[0].content}` + (chunks[1] ? `\n\n再补一点：${chunks[1].content}` : ''),
        sources: chunks.map((c, i) => ({ id: String(i + 1), title: c.title, from: c.source })),
        state: 'ok',
        debug: { hits: chunks.length, ms: 0 }
      })
    }
  }

  // 用户与收藏
  if (method === 'GET' && p === '/users/me') {
    return { status: 200, payload: ok({ id: 'demo', nickname: '游客', isGuest: true }) }
  }
  if (p === '/collections') {
    const ids = read<string[]>(K_COLLECTIONS, [])
    if (method === 'GET') {
      return {
        status: 200,
        payload: ok(ids.map((id) => articles.find((a) => a.id === id)).filter(Boolean).map((a) => toListItem(a as (typeof articles)[number])))
      }
    }
    if (method === 'POST') {
      const id = String(body.articleId ?? '')
      if (!articles.some((a) => a.id === id)) return { status: 404, payload: fail(40401, '内容不存在或已下线') }
      const next = Array.from(new Set([...ids, id]))
      write(K_COLLECTIONS, next)
      return { status: 200, payload: ok({ collected: true, total: next.length }) }
    }
  }
  if (method === 'DELETE' && s.length === 2 && s[0] === 'collections') {
    const next = read<string[]>(K_COLLECTIONS, []).filter((x) => x !== s[1])
    write(K_COLLECTIONS, next)
    return { status: 200, payload: ok({ collected: false, total: next.length }) }
  }
  if (p === '/users/me/history') {
    if (method === 'GET') return { status: 200, payload: ok(read(K_HISTORY, [])) }
    if (method === 'POST') {
      const id = String(body.articleId ?? '')
      const a = articles.find((x) => x.id === id)
      if (!a) return { status: 404, payload: fail(40401, '内容不存在或已下线') }
      const rows = read<{ id: string; title: string; tag: string; at: string }[]>(K_HISTORY, []).filter((h) => h.id !== id)
      rows.unshift({ id: a.id, title: a.title, tag: a.tag, at: new Date().toISOString() })
      write(K_HISTORY, rows.slice(0, 30))
      return { status: 200, payload: ok({ ok: true }) }
    }
    if (method === 'DELETE') {
      write(K_HISTORY, [])
      return { status: 200, payload: ok({ ok: true }) }
    }
  }

  return { status: 404, payload: fail(40401, `没有这个接口：${method} ${p}`) }
}

/* ------------------------------- 安装拦截器 ------------------------------ */

export function installEmbeddedApi() {
  const original = window.fetch.bind(window)

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const at = url.indexOf(BASE)
    if (at < 0) return original(input, init)

    const rest = url.slice(at + BASE.length)
    const [path, qs] = rest.split('?')
    const segments = path.split('/').filter(Boolean)
    const query = new URLSearchParams(qs ?? '')
    let body: Record<string, unknown> = {}
    try {
      body = init?.body ? JSON.parse(String(init.body)) : {}
    } catch {
      body = {}
    }

    await sleep(160 + Math.random() * 260)

    const { status, payload } = route({ method: (init?.method ?? 'GET').toUpperCase(), segments, query, body })
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'content-type': 'application/json', 'x-trace-id': payload.traceId }
    })
  }

  // eslint-disable-next-line no-console
  console.log('[ycyw] 离线演示模式：接口由本地拦截器提供，不依赖后端')
}
