import { http } from './http'
import type { ChatResult } from './types'

export interface ChatInput {
  conversationId?: string
  question: string
  cityId: number | null
}

/**
 * 一次问答。返回里带 state：
 *  - ok       正常作答，sources 是引用的资料
 *  - low      资料不足，已拒答
 *  - offscope 超出河南范围，已拒答
 * 调用方按 state 渲染不同气泡，不要把 low/offscope 当错误处理。
 */
export const chat = (input: ChatInput) => http.post<ChatResult>('/ai/chat', input)
