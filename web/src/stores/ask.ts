import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { chat, type AnswerState, type Source } from '../services/ai'

export interface Message {
  id: number
  role: 'ai' | 'user'
  text: string
  sources?: Source[]
  state?: AnswerState
}

let mid = 0
const nextId = () => ++mid

/**
 * 会话状态。技术方案里问答接口返回 answer / conversationId / sources / 降级状态，
 * 这里把四种状态都落到界面上：ok、low（资料不足）、offscope（跨省拒绝）。
 * 出错（限流等）由页面捕获后提示，不写入会话。
 */
export const useAskStore = defineStore('ask', () => {
  const messages = ref<Message[]>([
    {
      id: nextId(),
      role: 'ai',
      text: '我是牌牌，河南文化导览助手。只回答与河南有关的问题，资料不足时我会直接说不知道，不编造。'
    }
  ])
  const sending = ref(false)
  const conversationId = ref<string | undefined>(undefined)
  const cityId = ref<number | null>(null)
  const lastDebug = ref<{ hits: number; ms: number } | null>(null)

  const asked = computed(() => messages.value.filter((m) => m.role === 'user').length)

  async function ask(text: string) {
    const question = text.trim()
    if (!question || sending.value) return
    messages.value.push({ id: nextId(), role: 'user', text: question })
    sending.value = true
    try {
      const res = await chat({ conversationId: conversationId.value, question, cityId: cityId.value })
      conversationId.value = res.conversationId
      lastDebug.value = res.debug
      messages.value.push({
        id: nextId(),
        role: 'ai',
        text: res.answer,
        sources: res.sources,
        state: res.state
      })
    } finally {
      sending.value = false
    }
  }

  function reset() {
    conversationId.value = undefined
    lastDebug.value = null
    messages.value = [
      {
        id: nextId(),
        role: 'ai',
        text: '新会话开始。城市范围会跟随你当前浏览的城市，可以在上方切换。'
      }
    ]
  }

  function syncCity(id: number | null) {
    cityId.value = id
  }

  return { messages, sending, conversationId, cityId, lastDebug, asked, ask, reset, syncCity }
})
