<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import SIcon from '../components/SIcon.vue'
import Illo from '../components/Illo.vue'
import SSkeleton from '../components/SSkeleton.vue'
import SError from '../components/SError.vue'
import SEmpty from '../components/SEmpty.vue'
import { useCityStore } from '../stores/city'
import { getCitySpots } from '../services/culture'
import type { Attraction, CityRoute } from '../services/types'
import { ApiError } from '../services/http'
import { toast } from '../composables/toast'

const cityStore = useCityStore()

const spots = ref<Attraction[]>([])
const route = ref<CityRoute | null>(null)
const loading = ref(true)
const error = ref<ApiError | null>(null)

const nums = ['一', '二', '三', '四', '五']

const sourceLabel = computed(() => {
  if (cityStore.selectionSource === 'manual') return '手动选择'
  if (cityStore.selectionSource === 'location') return '定位推荐'
  return '默认'
})

async function load() {
  loading.value = true
  error.value = null
  try {
    const res = await getCitySpots(cityStore.current.id)
    spots.value = res.attractions
    route.value = res.route
  } catch (e) {
    error.value = e as ApiError
  } finally {
    loading.value = false
  }
}

function switchCity(id: number) {
  if (id === cityStore.current.id) return
  cityStore.selectManually(id)
  toast(`已切换到 ${cityStore.current.name}`)
}

onMounted(load)
watch(() => cityStore.current.id, load)
</script>

<template>
  <div class="page">
    <header class="head">
      <h1 class="head__title">城市导览</h1>
      <p class="head__sub">选一座城，按它自己的节奏走</p>
    </header>

    <div class="switch">
      <button
        v-for="c in cityStore.list"
        :key="c.id"
        class="switch__item"
        :class="{ on: cityStore.current.id === c.id }"
        @click="switchCity(c.id)"
      >
        {{ c.name }}
      </button>
    </div>

    <p class="source">
      <SIcon name="pin" :size="12" :sw="1.9" />
      当前城市来源：{{ sourceLabel }}
      <span v-if="cityStore.overridden" class="source__warn">· 已覆盖定位结果</span>
    </p>

    <section class="intro">
      <div class="intro__art">
        <Illo name="mountain" tone="celadon" />
      </div>
      <div class="intro__text">
        <h2 class="intro__name">{{ cityStore.current.name }}</h2>
        <p class="intro__sub">{{ cityStore.current.subtitle }}</p>
        <p class="intro__desc">{{ cityStore.current.intro }}</p>
      </div>
      <ul class="intro__tags">
        <li v-for="t in cityStore.current.tags" :key="t">{{ t }}</li>
      </ul>
    </section>

    <div class="sec">
      <h2 class="sec__title">城之胜</h2>
      <span class="sec__hint">{{ loading ? '加载中' : spots.length + ' 处' }}</span>
    </div>

    <div v-if="error" class="pad">
      <SError :message="error.message" :code="error.code" :trace-id="error.traceId" @retry="load" />
    </div>

    <div v-else-if="loading" class="spots loading">
      <SSkeleton v-for="i in 3" :key="i" />
    </div>

    <SEmpty v-else-if="!spots.length" text="这座城市还没有收录景点" hint="换一座城市看看，或者稍后再来" />

    <ul v-else class="spots">
      <li v-for="(a, i) in spots" :key="a.id" class="spot">
        <span class="spot__num">{{ nums[i] }}</span>
        <div class="spot__body">
          <h3 class="spot__name">{{ a.name }}</h3>
          <p class="spot__brief">{{ a.brief }}</p>
          <p class="meta">{{ a.area }} · {{ a.suggest }}</p>
        </div>
        <div class="spot__thumb">
          <Illo :name="a.illo" :tone="a.tone" />
        </div>
      </li>
    </ul>

    <template v-if="route && !loading && !error">
      <div class="sec">
        <h2 class="sec__title">{{ route.title }}</h2>
        <span class="sec__hint">{{ route.duration }}</span>
      </div>

      <ol class="route">
        <li v-for="(s, i) in route.stops" :key="s.name" class="stop">
          <div class="stop__rail">
            <span class="stop__dot" />
            <span v-if="i < route.stops.length - 1" class="stop__line" />
          </div>
          <div class="stop__body">
            <p class="stop__time">{{ s.time }}</p>
            <h4 class="stop__name">{{ s.name }}</h4>
            <p class="stop__note">{{ s.note }}</p>
          </div>
        </li>
      </ol>

      <div class="tip">
        <SIcon name="info" :size="15" :sw="1.8" />
        <span>路线按步行与公共交通估算，未含排队与闭馆时间。</span>
      </div>
    </template>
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
.head__sub {
  margin-top: 6px;
  font-size: 12px;
  color: var(--ink-3);
}

.switch {
  display: inline-flex;
  margin: 16px 18px 0;
  padding: 3px;
  border-radius: 999px;
  background: var(--paper-3);
  border: 1px solid var(--line);
}
.switch__item {
  padding: 6px 20px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--ink-2);
  transition: all 0.18s ease;
}
.switch__item.on {
  background: var(--paper-2);
  color: var(--clay);
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(58, 42, 26, 0.1);
}

.source {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 10px 18px 0;
  font-size: 10.5px;
  color: var(--ink-3);
}
.source__warn {
  color: var(--ochre);
}

.intro {
  position: relative;
  margin: 12px 18px 0;
  padding: 16px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
}
.intro__art {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 68px;
  height: 68px;
  border-radius: 10px;
  overflow: hidden;
  opacity: 0.9;
}
.intro__text {
  padding-right: 76px;
}
.intro__name {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.intro__sub {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--celadon);
  letter-spacing: 0.06em;
}
.intro__desc {
  margin-top: 9px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--ink-2);
  text-align: justify;
}
.intro__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--line);
  list-style: none;
}
.intro__tags li {
  font-size: 11px;
  color: var(--ink-2);
  background: var(--paper-3);
  border-radius: 4px;
  padding: 3px 8px;
}

.spots {
  list-style: none;
  margin: 0 18px;
  border-radius: var(--r-lg);
  background: var(--paper-2);
  border: 1px solid var(--line);
  overflow: hidden;
}
.spots.loading {
  padding: 0;
}
.spot {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 12px;
}
.spot + .spot {
  border-top: 1px solid var(--line-2);
}
.spot__num {
  flex: none;
  width: 20px;
  padding-top: 2px;
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--clay);
  text-align: center;
}
.spot__body {
  flex: 1;
  min-width: 0;
}
.spot__name {
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.spot__brief {
  margin: 4px 0 5px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-3);
}
.spot__thumb {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 9px;
  overflow: hidden;
  margin-top: 2px;
}

.route {
  list-style: none;
  margin: 0 18px;
  padding: 4px 0;
}
.stop {
  display: flex;
  gap: 12px;
}
.stop__rail {
  position: relative;
  width: 9px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 5px;
}
.stop__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--paper);
  border: 2px solid var(--clay);
  flex: none;
}
.stop__line {
  flex: 1;
  width: 1px;
  background: linear-gradient(var(--celadon-2), var(--line));
  margin-top: 3px;
}
.stop__body {
  padding-bottom: 18px;
}
.stop__time {
  font-family: var(--font-serif);
  font-size: 12px;
  color: var(--celadon);
  font-weight: 700;
  letter-spacing: 0.04em;
}
.stop__name {
  margin-top: 2px;
  font-size: 13.5px;
  font-weight: 700;
}
.stop__note {
  margin-top: 3px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-3);
}

.tip {
  display: flex;
  gap: 7px;
  align-items: flex-start;
  margin: 4px 18px 0;
  padding: 10px 12px;
  border-radius: var(--r-md);
  background: var(--celadon-soft);
  color: #4a6663;
  font-size: 11px;
  line-height: 1.6;
}
.tip :deep(svg) {
  flex: none;
  margin-top: 1px;
}
.pad {
  margin: 0 18px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
}
</style>
