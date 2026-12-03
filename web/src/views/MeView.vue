<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SIcon from '../components/SIcon.vue'
import Illo from '../components/Illo.vue'
import SSheet from '../components/SSheet.vue'
import SEmpty from '../components/SEmpty.vue'
import { useUserStore } from '../stores/user'
import { useAskStore } from '../stores/ask'
import { listCollections } from '../services/user'
import type { ArticleListItem } from '../services/culture'
import { toast } from '../composables/toast'

const router = useRouter()
const user = useUserStore()
const ask = useAskStore()

const sheet = ref<'none' | 'collections' | 'history' | 'chats'>('none')
const collected = ref<ArticleListItem[]>([])
const loadingSheet = ref(false)

const offline = import.meta.env.VITE_EMBEDDED === '1'

const stats = computed(() => [
  { n: String(user.collectionCount), label: '收藏' },
  { n: String(user.historyCount), label: '浏览' },
  { n: String(ask.asked), label: '问答' }
])

const questions = computed(() => ask.messages.filter((m) => m.role === 'user').slice().reverse())

async function openCollections() {
  sheet.value = 'collections'
  loadingSheet.value = true
  try {
    collected.value = await listCollections()
  } finally {
    loadingSheet.value = false
  }
}

function openHistory() {
  if (!user.historyCount) {
    toast('还没有浏览记录')
    return
  }
  sheet.value = 'history'
}

function openChats() {
  if (!questions.value.length) {
    toast('本次会话还没有提问')
    return
  }
  sheet.value = 'chats'
}

function fmt(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

onMounted(() => user.init())
</script>

<template>
  <div class="page">
    <header class="head">
      <h1 class="head__title">我的</h1>
    </header>

    <section class="user">
      <div class="seal"><span>味</span></div>
      <div class="user__body">
        <h2 class="user__name">{{ user.me?.nickname ?? '游客' }}</h2>
        <p class="user__sub">{{ user.isGuest ? '登录后同步收藏与问答' : '已登录' }}</p>
      </div>
      <button class="login" @click="toast('登录需要小程序 / 公众号配置，演示版跳过')">微信登录</button>
    </section>

    <div class="stats">
      <div v-for="(s, i) in stats" :key="s.label" class="stats__item">
        <b>{{ s.n }}</b>
        <span>{{ s.label }}</span>
        <i v-if="i < stats.length - 1" />
      </div>
    </div>

    <ul class="group">
      <li class="cell" @click="openCollections">
        <span class="cell__icon"><SIcon name="bookmark" :size="17" :sw="1.75" /></span>
        <span class="cell__label">我的收藏</span>
        <span class="cell__extra">{{ user.collectionCount }} 条</span>
        <SIcon name="chevron-right" :size="14" :sw="1.9" class="cell__arrow" />
      </li>
      <li class="cell" @click="openHistory">
        <span class="cell__icon"><SIcon name="history" :size="17" :sw="1.75" /></span>
        <span class="cell__label">浏览记录</span>
        <span class="cell__extra">{{ user.historyCount }} 条</span>
        <SIcon name="chevron-right" :size="14" :sw="1.9" class="cell__arrow" />
      </li>
      <li class="cell" @click="openChats">
        <span class="cell__icon"><SIcon name="ask" :size="17" :sw="1.75" /></span>
        <span class="cell__label">问答历史</span>
        <span class="cell__extra">{{ ask.asked }} 次</span>
        <SIcon name="chevron-right" :size="14" :sw="1.9" class="cell__arrow" />
      </li>
    </ul>

    <ul class="group">
      <li class="cell" @click="toast('设置页待接：通知、缓存、隐私')">
        <span class="cell__icon"><SIcon name="settings" :size="17" :sw="1.75" /></span>
        <span class="cell__label">设置</span>
        <span class="cell__extra" />
        <SIcon name="chevron-right" :size="14" :sw="1.9" class="cell__arrow" />
      </li>
      <li class="cell" @click="toast('一城一味 v0.2.0 · 演示版')">
        <span class="cell__icon"><SIcon name="info" :size="17" :sw="1.75" /></span>
        <span class="cell__label">关于一城一味</span>
        <span class="cell__extra">v0.2.0</span>
        <SIcon name="chevron-right" :size="14" :sw="1.9" class="cell__arrow" />
      </li>
    </ul>

    <p v-if="offline" class="offline">离线演示包 · 数据打包在应用内</p>
    <p class="foot">一城一味 v0.2.0 · 演示版</p>
    <p class="foot foot--dim">内容仅限河南省 · 资料经人工审核</p>

    <!-- 收藏 -->
    <SSheet :open="sheet === 'collections'" title="我的收藏" @close="sheet = 'none'">
      <p v-if="loadingSheet" class="sheethint">加载中…</p>
      <SEmpty v-else-if="!collected.length" text="还没有收藏" hint="在文章页点一下收藏，这里就会出现" />
      <ul v-else class="sheetlist">
        <li v-for="a in collected" :key="a.id" class="sheetrow" @click="sheet = 'none'; router.push(`/article/${a.id}`)">
          <div class="sheetrow__thumb"><Illo :name="a.illo" :tone="a.tone" /></div>
          <div>
            <p class="sheetrow__title">{{ a.title }}</p>
            <p class="sheetrow__sub">{{ a.tag }} · {{ a.minutes }} 分钟</p>
          </div>
        </li>
      </ul>
    </SSheet>

    <!-- 浏览记录 -->
    <SSheet :open="sheet === 'history'" title="浏览记录" @close="sheet = 'none'">
      <p v-if="!user.history.length" class="sheethint">还没有记录</p>
      <ul v-else class="sheetlist">
        <li
          v-for="h in user.history"
          :key="h.id + h.at"
          class="sheetrow"
          @click="sheet = 'none'; router.push(`/article/${h.id}`)"
        >
          <div>
            <p class="sheetrow__title">{{ h.title }}</p>
            <p class="sheetrow__sub">{{ h.tag }} · {{ fmt(h.at) }}</p>
          </div>
        </li>
      </ul>
    </SSheet>

    <!-- 问答历史 -->
    <SSheet :open="sheet === 'chats'" title="本会话提问" @close="sheet = 'none'">
      <ul class="sheetlist">
        <li v-for="q in questions" :key="q.id" class="sheetrow" @click="sheet = 'none'; router.push('/ask')">
          <div>
            <p class="sheetrow__title">{{ q.text }}</p>
            <p class="sheetrow__sub">问牌牌</p>
          </div>
        </li>
      </ul>
      <p class="sheetnote">演示版只保留当前会话；接后端后按会话存库。</p>
    </SSheet>
  </div>
</template>

<style scoped>
.head {
  padding: 10px 18px 0;
}
.head__title {
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.user {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 14px 18px 0;
  padding: 16px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
}
.seal {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 8px;
  background: var(--clay);
  display: grid;
  place-items: center;
  position: relative;
}
.seal::before {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 5px;
}
.seal span {
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  line-height: 1;
  transform: translateY(1px);
}
.user__body {
  flex: 1;
  min-width: 0;
}
.user__name {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 700;
}
.user__sub {
  margin-top: 4px;
  font-size: 11px;
  color: var(--ink-3);
}
.login {
  flex: none;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--clay);
  color: var(--clay);
  font-size: 11.5px;
  font-weight: 600;
}

.stats {
  display: flex;
  margin: 12px 18px 0;
  padding: 14px 0;
  border-radius: var(--r-md);
  background: var(--paper-2);
  border: 1px solid var(--line);
}
.stats__item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.stats__item b {
  font-family: var(--font-serif);
  font-size: 19px;
  color: var(--ink);
  line-height: 1;
}
.stats__item span {
  font-size: 11px;
  color: var(--ink-3);
}
.stats__item i {
  position: absolute;
  right: 0;
  top: 4px;
  width: 1px;
  height: 26px;
  background: var(--line);
}

.group {
  list-style: none;
  margin: 12px 18px 0;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  overflow: hidden;
}
.cell {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 14px;
  cursor: pointer;
}
.cell + .cell {
  border-top: 1px solid var(--line-2);
}
.cell__icon {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--paper-3);
  color: var(--ink-2);
}
.cell__label {
  flex: 1;
  font-size: 13.5px;
}
.cell__extra {
  font-size: 11.5px;
  color: var(--ink-3);
}
.cell__arrow {
  color: var(--line);
}

.offline {
  margin: 18px 18px 0;
  text-align: center;
  font-size: 10.5px;
  color: var(--celadon);
  letter-spacing: 0.04em;
}

.foot {
  margin: 20px 18px 0;
  text-align: center;
  font-size: 10.5px;
  color: var(--ink-3);
}
.foot--dim {
  margin-top: 5px;
  opacity: 0.8;
}

.sheetlist {
  list-style: none;
  border-radius: 12px;
  border: 1px solid var(--line);
  overflow: hidden;
  background: var(--paper-2);
}
.sheetrow {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  cursor: pointer;
}
.sheetrow + .sheetrow {
  border-top: 1px solid var(--line-2);
}
.sheetrow__thumb {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  overflow: hidden;
}
.sheetrow__title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}
.sheetrow__sub {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
}
.sheethint {
  padding: 24px 0;
  text-align: center;
  font-size: 12px;
  color: var(--ink-3);
}
.sheetnote {
  margin-top: 12px;
  font-size: 10.5px;
  color: var(--ink-3);
  line-height: 1.7;
}
</style>
