<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import SIcon from '../components/SIcon.vue'
import Illo from '../components/Illo.vue'
import SSkeleton from '../components/SSkeleton.vue'
import SError from '../components/SError.vue'
import SEmpty from '../components/SEmpty.vue'
import SSheet from '../components/SSheet.vue'
import { useCityStore } from '../stores/city'
import { getCategories, getCultures, getOverview, resolveCity, type ArticleListItem } from '../services/culture'
import { ApiError } from '../services/http'
import type { Category } from '../services/types'
import { toast } from '../composables/toast'

const router = useRouter()
const cityStore = useCityStore()

const catId = ref('')
const list = ref<ArticleListItem[]>([])
const overview = ref<{ articles: number; attractions: number; routes: number } | null>(null)

const loading = ref(true)
const error = ref<ApiError | null>(null)
const statsLoading = ref(true)

const cityOpen = ref(false)

const catList = ref<Category[]>([])
const cats = computed(() => [{ id: '', name: '全部' }, ...catList.value])
const featured = computed(() => list.value[0] ?? null)
const rest = computed(() => list.value.slice(1))

async function loadList() {
  loading.value = true
  error.value = null
  try {
    const p = await getCultures({ cityId: cityStore.current.id, categoryId: catId.value || undefined })
    list.value = p.list
  } catch (e) {
    error.value = e as ApiError
    list.value = []
  } finally {
    loading.value = false
  }
}

async function loadOverview() {
  statsLoading.value = true
  try {
    overview.value = await getOverview(cityStore.current.id)
  } finally {
    statsLoading.value = false
  }
}

function openCity() {
  cityOpen.value = true
}

function pickCity(id: number) {
  if (id === cityStore.current.id) {
    cityOpen.value = false
    return
  }
  cityStore.selectManually(id)
  cityOpen.value = false
  toast(`已切换到 ${cityStore.current.name}`)
}

async function locate() {
  if (cityStore.locating) return
  cityStore.locating = true
  try {
    // 模拟一次定位：郑州城市中心的坐标（真实项目由 uni.getLocation 提供）
    const res = await resolveCity({ latitude: 34.7466, longitude: 113.6253, coordType: 'gcj02' })
    cityStore.applyLocation(res.cityId)
    toast(res.resolved ? `已定位到 ${res.cityName}` : '定位在河南省外，已保留当前城市')
  } catch (e) {
    toast((e as ApiError).message)
  } finally {
    cityStore.locating = false
  }
}

async function loadCategories() {
  try {
    catList.value = await getCategories()
  } catch {
    // 分类拉不到就只留「全部」，不影响列表
  }
}

onMounted(() => {
  loadCategories()
  loadList()
  loadOverview()
})

watch(
  () => [cityStore.current.id, catId.value],
  () => {
    loadList()
    loadOverview()
  }
)
</script>

<template>
  <div class="page">
    <header class="topbar">
      <button class="city" @click="openCity">
        <SIcon name="pin" :size="15" :sw="1.8" />
        <span class="city__name">{{ cityStore.current.name }}</span>
        <SIcon name="chevron-down" :size="13" :sw="2" />
      </button>
      <button class="iconbtn" aria-label="搜索">
        <SIcon name="search" :size="20" :sw="1.8" />
      </button>
    </header>

    <section class="hero">
      <svg class="hero__pattern" viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <pattern id="clayWave" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M0 12 L4.5 5.5 L9 12 L13.5 5.5 L18 12" fill="none" stroke="currentColor" stroke-width="1" />
            <circle cx="9" cy="2.6" r="0.9" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="140" height="140" fill="url(#clayWave)" />
      </svg>

      <p class="hero__eyebrow">河　南 · {{ cityStore.current.name }}</p>
      <h1 class="hero__title">一城一味</h1>
      <p class="hero__sub">从仰韶的陶纹，到汝窑的天青</p>

      <div class="hero__stats">
        <template v-if="statsLoading">
          <span class="dot" /><span class="dot" /><span class="dot" />
        </template>
        <template v-else-if="overview">
          <span><b>{{ overview.articles }}</b> 篇文化</span>
          <i />
          <span><b>{{ overview.attractions }}</b> 处古迹</span>
          <i />
          <span><b>{{ overview.routes }}</b> 条路线</span>
        </template>
      </div>
    </section>

    <nav class="cats scroll-x">
      <button
        v-for="c in cats"
        :key="c.id"
        class="chip"
        :class="{ 'chip--on': catId === c.id }"
        @click="catId = c.id"
      >
        {{ c.name }}
      </button>
    </nav>

    <div class="sec">
      <h2 class="sec__title">今日一味</h2>
      <span class="sec__hint">每日更新</span>
    </div>

    <div v-if="loading" class="pad">
      <SSkeleton variant="line" height="128px" />
    </div>

    <SError
      v-else-if="error"
      :message="error.message"
      :code="error.code"
      :trace-id="error.traceId"
      @retry="loadList"
    />

    <template v-else>
      <SEmpty
        v-if="!featured"
        text="这个分类下还没有内容"
        hint="换一个分类，或者先把城市切回郑州看看"
        action="看全部"
        @action="catId = ''"
      />

      <article v-else class="feature" @click="router.push(`/article/${featured.id}`)">
        <div class="feature__thumb">
          <Illo :name="featured.illo" :tone="featured.tone" />
        </div>
        <div class="feature__body">
          <p class="tag">{{ featured.tag }}</p>
          <h3 class="feature__title">{{ featured.title }}</h3>
          <p class="feature__excerpt">{{ featured.excerpt }}</p>
          <p class="meta">收藏 {{ featured.collections }} · {{ featured.minutes }} 分钟读完</p>
        </div>
      </article>

      <div class="sec">
        <h2 class="sec__title">城中事</h2>
        <span class="sec__hint">{{ cityStore.current.name }} · 全部</span>
      </div>

      <div v-if="loading" class="list">
        <SSkeleton v-for="i in 3" :key="i" />
      </div>

      <ul v-else-if="rest.length" class="list">
        <li v-for="a in rest" :key="a.id" class="row" @click="router.push(`/article/${a.id}`)">
          <div class="row__thumb">
            <Illo :name="a.illo" :tone="a.tone" />
          </div>
          <div class="row__body">
            <h4 class="row__title">{{ a.title }}</h4>
            <p class="row__excerpt">{{ a.excerpt }}</p>
            <p class="meta">{{ a.tag }} · {{ a.minutes }} 分钟读完</p>
          </div>
        </li>
      </ul>
    </template>

    <p class="foot">内容仅限河南省 · 资料经人工审核后发布</p>

    <!-- 城市选择 -->
    <SSheet :open="cityOpen" title="选择城市" @close="cityOpen = false">
      <div class="loc">
        <div class="loc__head">
          <SIcon name="pin" :size="14" :sw="1.9" />
          <span>{{ cityStore.located ? '已定位' : '尚未定位' }}</span>
          <button class="loc__btn" :disabled="cityStore.locating" @click="locate">
            {{ cityStore.locating ? '定位中…' : cityStore.located ? '重新定位' : '定位一次' }}
          </button>
        </div>
        <p class="loc__note">
          <template v-if="cityStore.recommended">
            推荐城市：{{ cityStore.recommended.name }}（来源：定位）
          </template>
          <template v-else>定位只用于推荐，不影响你手动选择的结果。</template>
        </p>
        <button
          v-if="cityStore.recommended && cityStore.current.id !== cityStore.recommended.id"
          class="loc__use"
          @click="cityStore.useRecommended(); cityOpen = false"
        >
          使用推荐城市「{{ cityStore.recommended.name }}」
        </button>
      </div>

      <ul class="citylist">
        <li
          v-for="c in cityStore.list"
          :key="c.id"
          class="cityrow"
          :class="{ on: c.id === cityStore.current.id }"
          @click="pickCity(c.id)"
        >
          <div>
            <p class="cityrow__name">{{ c.name }}</p>
            <p class="cityrow__sub">{{ c.subtitle }}</p>
          </div>
          <SIcon v-if="c.id === cityStore.current.id" name="check" :size="16" :sw="2.2" />
        </li>
      </ul>

      <p class="sheet__note">
        手动选城后，即使定位在别的城市，刷新也不会被覆盖。当前来源：{{
          cityStore.selectionSource === 'manual' ? '手动选择' : cityStore.selectionSource === 'location' ? '定位' : '默认'
        }}
      </p>
    </SSheet>
  </div>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 12px 0 18px;
  background: rgba(247, 242, 231, 0.9);
  backdrop-filter: blur(10px);
}
.city {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--ink);
}
.city__name {
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.city :deep(svg:first-child) {
  color: var(--clay);
}
.iconbtn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--ink-2);
}

.hero {
  position: relative;
  margin: 4px 18px 0;
  padding: 22px 20px 18px;
  border-radius: 20px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
  overflow: hidden;
}
.hero__pattern {
  position: absolute;
  top: -14px;
  right: -12px;
  width: 132px;
  height: 132px;
  color: var(--clay);
  opacity: 0.16;
  -webkit-mask-image: radial-gradient(circle at 78% 18%, #000 0%, transparent 72%);
  mask-image: radial-gradient(circle at 78% 18%, #000 0%, transparent 72%);
}
.hero__eyebrow {
  font-size: 10.5px;
  letter-spacing: 0.2em;
  color: var(--celadon);
  font-weight: 600;
}
.hero__title {
  margin-top: 10px;
  font-family: var(--font-serif);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.2;
}
.hero__sub {
  margin-top: 8px;
  font-family: var(--font-serif);
  font-size: 13px;
  color: var(--ink-2);
  letter-spacing: 0.04em;
}
.hero__stats {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px dashed var(--line);
  font-size: 11.5px;
  color: var(--ink-3);
  min-height: 34px;
}
.hero__stats b {
  font-family: var(--font-serif);
  font-size: 14px;
  color: var(--clay);
  margin-right: 3px;
  font-weight: 700;
}
.hero__stats i {
  width: 1px;
  height: 10px;
  background: var(--line);
}
.dot {
  width: 46px;
  height: 10px;
  border-radius: 4px;
  background: var(--paper-3);
  animation: pulse 1.2s ease infinite;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

.cats {
  display: flex;
  gap: 8px;
  padding: 16px 18px 2px;
}
.chip {
  flex: none;
  height: 30px;
  padding: 0 14px;
  border-radius: 15px;
  border: 1px solid var(--line);
  background: var(--paper-2);
  font-size: 12.5px;
  color: var(--ink-2);
  transition: all 0.16s ease;
}
.chip--on {
  background: var(--clay);
  border-color: var(--clay);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(168, 64, 46, 0.22);
}

.pad {
  margin: 0 18px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 12px;
}

.feature {
  display: flex;
  gap: 13px;
  margin: 0 18px;
  padding: 12px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
}
.feature__thumb {
  flex: none;
  width: 104px;
  height: 104px;
  border-radius: 12px;
  overflow: hidden;
}
.feature__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.tag {
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--clay);
  font-weight: 600;
}
.feature__title {
  margin-top: 5px;
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.01em;
}
.feature__excerpt {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.feature__body .meta {
  margin-top: auto;
  padding-top: 6px;
}

.list {
  margin: 0 18px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  overflow: hidden;
  list-style: none;
}
.row {
  display: flex;
  gap: 12px;
  padding: 13px 12px;
  cursor: pointer;
}
.row + .row {
  border-top: 1px solid var(--line-2);
}
.row__thumb {
  flex: none;
  width: 66px;
  height: 66px;
  border-radius: 10px;
  overflow: hidden;
}
.row__body {
  min-width: 0;
}
.row__title {
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.row__excerpt {
  margin: 4px 0 5px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--ink-3);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.foot {
  margin: 22px 18px 0;
  text-align: center;
  font-size: 10.5px;
  color: var(--ink-3);
  letter-spacing: 0.04em;
}

/* —— 城市选择面板 —— */
.loc {
  padding: 12px 13px;
  border-radius: 12px;
  background: var(--celadon-soft);
}
.loc__head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #3f5c59;
  font-weight: 600;
}
.loc__btn {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--celadon);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.loc__btn:disabled {
  opacity: 0.6;
}
.loc__note {
  margin-top: 7px;
  font-size: 11px;
  line-height: 1.6;
  color: #4a6663;
}
.loc__use {
  margin-top: 9px;
  width: 100%;
  padding: 8px;
  border-radius: 8px;
  background: var(--paper-2);
  border: 1px solid var(--celadon-2);
  color: #3f5c59;
  font-size: 12px;
  font-weight: 600;
}

.citylist {
  list-style: none;
  margin-top: 14px;
  border-radius: 12px;
  border: 1px solid var(--line);
  overflow: hidden;
}
.cityrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 14px;
  background: var(--paper-2);
  color: var(--ink-3);
}
.cityrow + .cityrow {
  border-top: 1px solid var(--line-2);
}
.cityrow.on {
  color: var(--clay);
}
.cityrow__name {
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink);
}
.cityrow.on .cityrow__name {
  color: var(--clay);
}
.cityrow__sub {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
}
.sheet__note {
  margin-top: 14px;
  font-size: 10.5px;
  line-height: 1.7;
  color: var(--ink-3);
}
</style>
