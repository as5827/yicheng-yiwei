<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SIcon from '../components/SIcon.vue'
import Illo from '../components/Illo.vue'
import SNav from '../components/SNav.vue'
import SSkeleton from '../components/SSkeleton.vue'
import SError from '../components/SError.vue'
import { getCulture, getCultures, type ArticleListItem } from '../services/culture'
import type { Article } from '../services/types'
import { ApiError } from '../services/http'
import { useUserStore } from '../stores/user'
import { useCityStore } from '../stores/city'
import { toast } from '../composables/toast'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const cityStore = useCityStore()

const art = ref<Article | null>(null)
const related = ref<ArticleListItem[]>([])
const loading = ref(true)
const error = ref<ApiError | null>(null)
const collecting = ref(false)

const id = computed(() => String(route.params.id ?? ''))
const collected = computed(() => (art.value ? user.isCollected(art.value.id) : false))

const toneBg = computed(
  () =>
    ({
      clay: 'var(--clay-soft)',
      celadon: 'var(--celadon-soft)',
      ochre: 'var(--ochre-soft)',
      plum: 'var(--plum-soft)',
      paper: 'var(--paper-3)'
    }[art.value?.tone ?? 'paper'])
)

async function load() {
  loading.value = true
  error.value = null
  art.value = null
  try {
    const a = await getCulture(id.value)
    art.value = a
    user.view(a.id)
    const p = await getCultures({ cityId: cityStore.current.id, pageSize: 8 })
    related.value = p.list.filter((x) => x.id !== a.id).slice(0, 2)
  } catch (e) {
    error.value = e as ApiError
  } finally {
    loading.value = false
  }
}

async function collect() {
  if (!art.value || collecting.value) return
  collecting.value = true
  try {
    const on = await user.toggle(art.value.id)
    toast(on ? '已加入收藏' : '已取消收藏')
  } catch (e) {
    toast((e as ApiError).message)
  } finally {
    collecting.value = false
  }
}

function askThis() {
  if (!art.value) return
  router.push({ path: '/ask', query: { q: `介绍一下「${art.value.title}」相关的背景` } })
}

onMounted(load)
watch(id, load)
</script>

<template>
  <div class="page article">
    <SNav back>
      <template #right>
        <button class="navbtn" aria-label="分享" @click="toast('演示版暂未接入分享')">
          <SIcon name="share" :size="18" :sw="1.8" />
        </button>
      </template>
    </SNav>

    <div v-if="loading" class="loading">
      <SSkeleton variant="line" height="150px" />
      <div class="loading__card">
        <SSkeleton variant="line" height="20px" />
        <SSkeleton variant="line" height="14px" />
        <SSkeleton variant="line" height="14px" />
      </div>
    </div>

    <SError
      v-else-if="error"
      :message="error.message"
      :code="error.code"
      :trace-id="error.traceId"
      action="回到首页"
      @retry="router.push('/home')"
    />

    <template v-else-if="art">
      <div class="cover" :style="{ background: toneBg }">
        <svg class="cover__pattern" viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="coverWave" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M0 14 L5 6.5 L10 14 L15 6.5 L20 14" fill="none" stroke="currentColor" stroke-width="1" />
              <circle cx="10" cy="3" r="1" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="200" height="140" fill="url(#coverWave)" />
        </svg>
        <span class="cover__mark">{{ art.mark }}</span>
        <span class="cover__tag">{{ art.tag }}</span>
      </div>

      <article class="doc">
        <h1 class="doc__title">{{ art.title }}</h1>
        <p class="doc__meta">
          <span>{{ art.source }}</span>
          <i />
          <span>{{ art.minutes }} 分钟读完</span>
          <i />
          <span>{{ art.cityId === null ? '河南省级' : cityStore.list.find((c) => c.id === art?.cityId)?.name }}</span>
        </p>

        <p v-for="(p, i) in art.body" :key="i" class="doc__p">{{ p }}</p>

        <blockquote v-if="art.quote" class="quote">
          <p>{{ art.quote.text }}</p>
          <cite>—— {{ art.quote.from }}</cite>
        </blockquote>

        <div v-if="art.tips?.length" class="tips">
          <p class="tips__h">
            <SIcon name="spark" :size="14" :sw="1.7" />
            怎么听出来
          </p>
          <ul>
            <li v-for="t in art.tips" :key="t">{{ t }}</li>
          </ul>
        </div>

        <p class="reviewed">
          <SIcon name="check" :size="13" :sw="2" />
          {{ art.reviewedAt }}
        </p>
      </article>

      <div v-if="related.length" class="sec">
        <h2 class="sec__title">相关一味</h2>
      </div>

      <ul v-if="related.length" class="rel">
        <li v-for="r in related" :key="r.id" class="rel__row" @click="router.push(`/article/${r.id}`)">
          <div class="rel__thumb"><Illo :name="r.illo" :tone="r.tone" /></div>
          <div>
            <p class="rel__title">{{ r.title }}</p>
            <p class="meta">{{ r.tag }}</p>
          </div>
        </li>
      </ul>

      <div class="actions">
        <button class="act" :class="{ 'act--on': collected }" @click="collect">
          <SIcon name="bookmark" :size="17" :sw="collected ? 2.2 : 1.8" />
          {{ collected ? '已收藏' : '收藏' }}
        </button>
        <button class="act act--primary" @click="askThis">
          <SIcon name="ask" :size="17" :sw="1.8" />
          问问 AI 这段
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.article {
  padding-bottom: 84px;
}
.navbtn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--ink-2);
}
.loading {
  padding: 4px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.loading__card {
  background: var(--paper-2);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cover {
  position: relative;
  margin: 4px 18px 0;
  height: 150px;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid var(--line);
}
.cover__pattern {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--clay);
  opacity: 0.14;
  -webkit-mask-image: linear-gradient(to bottom right, #000 10%, transparent 78%);
  mask-image: linear-gradient(to bottom right, #000 10%, transparent 78%);
}
.cover__mark {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-52%);
  font-family: var(--font-serif);
  font-size: 84px;
  font-weight: 700;
  line-height: 1;
  color: var(--ink);
  opacity: 0.13;
}
.cover__tag {
  position: absolute;
  left: 12px;
  top: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.92);
  color: var(--clay);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.doc {
  margin: -18px 18px 0;
  padding: 18px 16px 16px;
  border-radius: 16px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
  position: relative;
}
.doc__title {
  font-family: var(--font-serif);
  font-size: 21px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: 0.02em;
}
.doc__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-bottom: 14px;
  border-bottom: 1px dashed var(--line);
  font-size: 10.5px;
  color: var(--ink-3);
  flex-wrap: wrap;
}
.doc__meta i {
  width: 1px;
  height: 9px;
  background: var(--line);
}
.doc__p {
  margin-top: 14px;
  font-size: 13.5px;
  line-height: 1.95;
  color: #34302b;
  text-align: justify;
  letter-spacing: 0.01em;
}

.quote {
  margin: 16px 0 0;
  padding: 12px 14px;
  border-left: 3px solid var(--clay);
  border-radius: 0 8px 8px 0;
  background: var(--paper-3);
}
.quote p {
  font-family: var(--font-serif);
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--ink);
  font-weight: 600;
}
.quote cite {
  display: block;
  margin-top: 6px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--ink-3);
}

.tips {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--celadon-soft);
}
.tips__h {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 700;
  color: #3f5b58;
  letter-spacing: 0.02em;
}
.tips ul {
  margin: 8px 0 0 2px;
  padding-left: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.tips li {
  font-size: 11.5px;
  line-height: 1.65;
  color: #3f5b58;
}

.reviewed {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed var(--line);
  font-size: 10.5px;
  color: var(--celadon);
}

.rel {
  list-style: none;
  margin: 0 18px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  overflow: hidden;
}
.rel__row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 12px;
}
.rel__row + .rel__row {
  border-top: 1px solid var(--line-2);
}
.rel__thumb {
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 9px;
  overflow: hidden;
}
.rel__title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}
.rel .meta {
  margin-top: 3px;
}

.actions {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0;
  width: min(390px, 100vw);
  display: flex;
  gap: 10px;
  padding: 10px 18px 16px;
  background: rgba(247, 242, 231, 0.96);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--line);
}
.act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 42px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--paper-2);
  font-size: 13px;
  color: var(--ink-2);
}
.act--on {
  border-color: var(--clay);
  color: var(--clay);
  background: var(--clay-soft);
}
.act--primary {
  flex: 1;
  background: var(--clay);
  border-color: var(--clay);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 8px 18px rgba(168, 64, 46, 0.24);
}
</style>
