<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import SIcon from '../components/SIcon.vue'
import { useAskStore } from '../stores/ask'
import { useCityStore } from '../stores/city'
import { ApiError } from '../services/http'
import { toast } from '../composables/toast'

const askStore = useAskStore()
const cityStore = useCityStore()
const route = useRoute()

const draft = ref('')
const scroller = ref<HTMLElement | null>(null)

const suggests = ['豫剧二八板是什么？', '汝瓷为什么传世少？', '嵖岈山的石头怎么形成的？', '苏州园林和河南民居的区别']

const cityName = computed(() => cityStore.current.name)
const pending = computed(() => askStore.sending)

async function scrollToEnd() {
  await nextTick()
  const el = scroller.value
  if (!el) return
  // 用即时滚动而不是平滑滚动：小程序端 WebView 对 smooth 的支持不一致，
  // 而且截图/自动化里 smooth 经常停在半路。
  el.scrollTop = el.scrollHeight
  window.setTimeout(() => {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  }, 60)
}

async function send() {
  const text = draft.value.trim()
  if (!text || askStore.sending) return
  draft.value = ''
  try {
    await askStore.ask(text)
  } catch (e) {
    const err = e as ApiError
    toast(err.message || '发送失败了')
    // 失败时把内容放回输入框，避免用户重打
    draft.value = text
  }
  scrollToEnd()
}

function useSuggest(q: string) {
  draft.value = q
}

function resetChat() {
  askStore.reset()
  toast('已开启新会话')
}

watch(
  () => askStore.messages.length,
  () => scrollToEnd()
)
watch(pending, (v) => {
  if (v) scrollToEnd()
})

watch(
  () => cityStore.current.id,
  (id) => {
    askStore.syncCity(id)
    toast(`检索范围已切换到 ${cityStore.current.name}`)
  }
)

onMounted(() => {
  askStore.syncCity(cityStore.current.id)
  const q = route.query.q
  if (typeof q === 'string' && q) {
    draft.value = q
    // ?auto=1 时直接发出去，便于截图与演示
    if (route.query.auto === '1') window.setTimeout(send, 150)
  }
  scrollToEnd()
})
</script>

<template>
  <div class="page ask">
    <header class="head">
      <div>
        <h1 class="head__title">问牌牌</h1>
        <p class="head__sub">只答河南的事 · 有出处</p>
      </div>
      <button class="ghost" aria-label="新对话" @click="resetChat">
        <SIcon name="plus" :size="18" :sw="1.9" />
      </button>
    </header>

    <div class="ctx">
      <SIcon name="pin" :size="13" :sw="1.9" />
      <span>检索范围：河南省级 + {{ cityName }}</span>
      <button class="ctx__switch" @click="$router.push('/city')">切换</button>
    </div>

    <div ref="scroller" class="thread scroll-y">
      <div v-for="m in askStore.messages" :key="m.id" class="msg" :class="`msg--${m.role}`">
        <div v-if="m.role === 'ai'" class="avatar">牌</div>

        <div class="bubble-wrap">
          <div
            class="bubble"
            :class="{ 'bubble--low': m.state === 'low', 'bubble--off': m.state === 'offscope' }"
          >
            <p v-for="(p, j) in m.text.split('\n\n')" :key="j" class="para">{{ p }}</p>

            <div v-if="m.state === 'low'" class="flag">
              <SIcon name="info" :size="13" :sw="1.9" />
              资料不足，未作答
            </div>
            <div v-else-if="m.state === 'offscope'" class="flag flag--off">
              <SIcon name="info" :size="13" :sw="1.9" />
              超出河南范围，已拒绝
            </div>
          </div>

          <div v-if="m.sources?.length" class="refs">
            <p class="refs__h">
              <SIcon name="book-open" :size="13" :sw="1.8" />
              依据 {{ m.sources.length }} 条
            </p>
            <ul>
              <li v-for="s in m.sources" :key="s.id">
                <span class="refs__n">{{ s.id }}</span>
                <div class="refs__body">
                  <p class="refs__t">{{ s.title }}</p>
                  <p class="refs__f">{{ s.from }}</p>
                </div>
              </li>
            </ul>
          </div>

          <div v-if="m.role === 'ai' && m.sources?.length" class="acts">
            <button @click="toast('已复制到剪贴板（演示）')">复制</button>
            <button @click="toast('感谢反馈，会进入质量清单')">有用</button>
            <button @click="toast('已记录，稍后会看检索日志')">没用</button>
          </div>
        </div>
      </div>

      <div v-if="pending" class="msg msg--ai">
        <div class="avatar">牌</div>
        <div class="bubble-wrap">
          <div class="bubble typing">
            <span /><span /><span />
          </div>
        </div>
      </div>
    </div>

    <div class="suggest">
      <p class="suggest__h">试试这样问</p>
      <div class="suggest__list scroll-x">
        <button v-for="q in suggests" :key="q" @click="useSuggest(q)">{{ q }}</button>
      </div>
    </div>

    <div class="composer">
      <button class="composer__mic" aria-label="语音输入" @click="toast('语音输入放在二期')">
        <SIcon name="mic" :size="19" :sw="1.7" />
      </button>
      <input
        v-model="draft"
        class="composer__input"
        placeholder="问一个关于河南的问题"
        :disabled="pending"
        @keyup.enter="send"
      />
      <button class="composer__send" :class="{ on: draft.trim() && !pending }" aria-label="发送" @click="send">
        <SIcon name="send" :size="17" :sw="1.9" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.ask {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-bottom: 0;
}
.head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 10px 14px 6px 18px;
}
.head__title {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.head__sub {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 0.02em;
}
.ghost {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--ink-2);
  border: 1px solid var(--line);
  background: var(--paper-2);
}

.ctx {
  flex: none;
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 4px 18px 0;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--celadon-soft);
  color: #46625f;
  font-size: 11px;
}
.ctx__switch {
  margin-left: auto;
  font-size: 11px;
  color: var(--celadon);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.thread {
  flex: 1;
  min-height: 0;
  padding: 14px 16px 8px;
}

.msg {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.msg--user {
  justify-content: flex-end;
}
.avatar {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--clay);
  color: #fff;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 700;
  margin-top: 2px;
}
.bubble-wrap {
  min-width: 0;
  max-width: 84%;
}
.msg--user .bubble-wrap {
  max-width: 76%;
}

.bubble {
  padding: 11px 13px;
  border-radius: 4px 14px 14px 14px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
}
.msg--user .bubble {
  border-radius: 14px 4px 14px 14px;
  background: var(--clay);
  border-color: var(--clay);
  color: #fff;
  box-shadow: 0 6px 16px rgba(168, 64, 46, 0.22);
}
.bubble--low {
  background: var(--paper-3);
  border-style: dashed;
  box-shadow: none;
}
.bubble--off {
  background: var(--ochre-soft);
  border-color: #e4d3b3;
  box-shadow: none;
}
.para {
  font-size: 13px;
  line-height: 1.72;
  letter-spacing: 0.01em;
}
.para + .para {
  margin-top: 8px;
}
.flag {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 10.5px;
  color: var(--ink-3);
}
.flag--off {
  color: #8a6a2f;
}

.typing {
  display: flex;
  gap: 4px;
  padding: 14px 16px;
}
.typing span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ink-3);
  animation: blink 1.1s infinite ease-in-out;
}
.typing span:nth-child(2) {
  animation-delay: 0.15s;
}
.typing span:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes blink {
  0%,
  80%,
  100% {
    opacity: 0.25;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

.refs {
  margin-top: 8px;
  padding: 9px 10px;
  border-radius: 10px;
  background: var(--paper-3);
  border: 1px solid var(--line);
}
.refs__h {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: var(--ink-3);
  letter-spacing: 0.04em;
}
.refs ul {
  list-style: none;
  margin-top: 7px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.refs li {
  display: flex;
  gap: 7px;
}
.refs__n {
  flex: none;
  width: 15px;
  height: 15px;
  border-radius: 4px;
  background: var(--celadon);
  color: #fff;
  font-size: 9.5px;
  display: grid;
  place-items: center;
  margin-top: 1px;
}
.refs__body {
  min-width: 0;
}
.refs__t {
  font-size: 11.5px;
  color: var(--ink);
  font-weight: 600;
  line-height: 1.4;
}
.refs__f {
  font-size: 10.5px;
  color: var(--ink-3);
  margin-top: 1px;
}

.acts {
  display: flex;
  gap: 6px;
  margin-top: 7px;
}
.acts button {
  font-size: 10.5px;
  color: var(--ink-3);
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--paper-2);
}

.suggest {
  flex: none;
  padding: 4px 14px 10px;
}
.suggest__h {
  font-size: 10.5px;
  color: var(--ink-3);
  margin-bottom: 7px;
  letter-spacing: 0.04em;
}
.suggest__list {
  display: flex;
  gap: 8px;
}
.suggest__list button {
  flex: none;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--paper-2);
  font-size: 11.5px;
  color: var(--ink-2);
  white-space: nowrap;
}

.composer {
  flex: none;
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px 12px;
  background: rgba(247, 242, 231, 0.96);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--line);
}
.composer__mic {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1px solid var(--line);
  background: var(--paper-2);
  color: var(--ink-2);
}
.composer__input {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--paper-2);
  font-family: inherit;
  font-size: 12.5px;
  color: var(--ink);
  outline: none;
}
.composer__input::placeholder {
  color: var(--ink-3);
}
.composer__input:focus {
  border-color: var(--celadon-2);
}
.composer__send {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--line);
  color: #fff;
  transition: background 0.18s ease;
}
.composer__send.on {
  background: var(--clay);
  box-shadow: 0 6px 14px rgba(168, 64, 46, 0.24);
}
</style>
