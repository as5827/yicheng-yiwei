import { Injectable } from '@nestjs/common'
import { ApiError, ERR } from '../../common/api-error'
import { RateLimiter } from '../../common/rate-limiter'
import { knowledge, offScopeKeywords, type KnowledgeChunk } from '../../data/seed'

export type AnswerState = 'ok' | 'low' | 'offscope'

export interface Source {
  id: string
  title: string
  from: string
}

export interface ChatResult {
  conversationId: string
  answer: string
  sources: Source[]
  state: AnswerState
  debug: { hits: number; ms: number }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * 演示版问答：关键词打分检索 + 模板拼装。
 *
 * 真实链路（见技术方案第五章）：
 *   问题向量化 → pgvector 在「省级 + 当前城市」范围内召回 → 重排取 top5~8
 *   → 拼上下文调大模型 → 后处理校验引用 → 返回答案与来源
 *
 * 这里保留了三件事，因为它们是产品逻辑而不是模型能力：
 *   1. 城市范围限定（省级通用 ∪ 当前城市，绝不跨省）
 *   2. 资料不足时明确拒答，不硬编
 *   3. 每个回答都带来源，前端据此渲染「依据 N 条」
 */
@Injectable()
export class AiService {
  private readonly limiter = new RateLimiter()
  private seq = 0

  async chat(input: { guestId: string; question: string; cityId?: number | null; conversationId?: string }): Promise<ChatResult> {
    const started = Date.now()

    // 单用户每分钟 5 次（技术方案写的是 3 次，演示放宽一点便于连续点）
    this.limiter.check(`ai:${input.guestId}`, 5, 60_000)

    const question = (input.question ?? '').trim()
    if (!question) throw new ApiError(ERR.INVALID, '问题不能为空')
    if (question.length > 200) throw new ApiError(ERR.INVALID, '问题太长了，尽量控制在 200 字以内')

    const conversationId = input.conversationId ?? `c_${++this.seq}_${Date.now().toString(36)}`

    // 模拟一次模型调用的耗时
    await sleep(320 + Math.random() * 380)

    const off = offScopeKeywords.find((w) => question.includes(w))
    if (off) {
      return {
        conversationId,
        answer: `资料里只收了河南的内容，「${off}」不在范围内，我不做跨省对比。如果你想了解河南本地的对应内容，我可以接着查。`,
        sources: [],
        state: 'offscope',
        debug: { hits: 0, ms: Date.now() - started }
      }
    }

    const chunks = this.retrieve(question, input.cityId ?? null)
    if (chunks.length === 0) {
      return {
        conversationId,
        answer: '这个问题我目前的资料里没有收录，先不乱讲。可以换个更具体的问法，比如某一座城市、某一项非遗或某件器物。',
        sources: [],
        state: 'low',
        debug: { hits: 0, ms: Date.now() - started }
      }
    }

    const lead = `按现有资料，${chunks[0].content}`
    const more = chunks[1] ? `\n\n再补一点：${chunks[1].content}` : ''

    return {
      conversationId,
      answer: lead + more,
      sources: chunks.map((c, i) => ({ id: String(i + 1), title: c.title, from: c.source })),
      state: 'ok',
      debug: { hits: chunks.length, ms: Date.now() - started }
    }
  }

  private retrieve(question: string, cityId: number | null): KnowledgeChunk[] {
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
}
