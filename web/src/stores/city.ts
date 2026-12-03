import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getCities } from '../services/culture'
import type { City } from '../services/types'

export type SelectionSource = 'location' | 'manual' | 'default'

interface Persisted {
  currentCityId: number | null
  selectionSource: SelectionSource
}

const KEY = 'ycyw:city'

/** 城市列表还没拉回来时先用它兜底，避免首屏拿不到 current */
const FALLBACK: City = {
  id: 1,
  name: '郑州',
  subtitle: '',
  intro: '',
  tags: [],
  center: { lat: 34.7466, lng: 113.6253 },
  enabled: true
}

function loadPersisted(): Persisted | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Persisted) : null
  } catch {
    return null
  }
}

function savePersisted(v: Persisted) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v))
  } catch {
    /* ignore */
  }
}

/**
 * 城市上下文。技术方案 2.4 的四条规则在这里落地：
 * - locationCityId：定位识别到的城市
 * - recommendedCityId：系统推荐的城市
 * - currentCityId：用户当前浏览的城市
 * - selectionSource：当前城市是怎么来的
 *
 * 定位结果不覆盖用户手选的城市；只有用户主动重新定位或点「使用推荐城市」时才更新浏览城市。
 */
export const useCityStore = defineStore('city', () => {
  const list = ref<City[]>([])
  const locationCityId = ref<number | null>(null)
  const recommendedCityId = ref<number | null>(null)
  const currentCityId = ref<number | null>(null)
  const selectionSource = ref<SelectionSource>('default')
  const locating = ref(false)
  const located = ref(false)
  const ready = ref(false)

  const current = computed(() => list.value.find((c) => c.id === currentCityId.value) ?? list.value[0] ?? FALLBACK)
  const recommended = computed(() => list.value.find((c) => c.id === recommendedCityId.value) ?? null)
  const overridden = computed(
    () =>
      selectionSource.value === 'manual' &&
      locationCityId.value !== null &&
      currentCityId.value !== locationCityId.value
  )

  function persist() {
    savePersisted({ currentCityId: currentCityId.value, selectionSource: selectionSource.value })
  }

  /** 拉城市列表并恢复上次的城市选择 */
  async function init() {
    if (ready.value) return
    try {
      list.value = await getCities()
    } catch {
      list.value = [FALLBACK]
      return
    }

    const saved = loadPersisted()
    if (saved && saved.currentCityId !== null && list.value.some((c) => c.id === saved.currentCityId)) {
      currentCityId.value = saved.currentCityId
      selectionSource.value = saved.selectionSource ?? 'default'
    } else {
      currentCityId.value = list.value[0]?.id ?? FALLBACK.id
      selectionSource.value = 'default'
    }
    ready.value = true
  }

  /** 定位成功后调用 */
  function applyLocation(cityId: number | null) {
    locationCityId.value = cityId
    recommendedCityId.value = cityId
    located.value = true
    // 只在用户没手动选过城市时，才让定位结果成为浏览城市
    if (selectionSource.value === 'default' && cityId !== null) {
      currentCityId.value = cityId
      persist()
    }
  }

  /** 用户手动选城 */
  function selectManually(cityId: number) {
    currentCityId.value = cityId
    selectionSource.value = 'manual'
    persist()
  }

  /** 用户点「使用推荐城市」 */
  function useRecommended() {
    if (recommendedCityId.value === null) return
    currentCityId.value = recommendedCityId.value
    selectionSource.value = 'location'
    persist()
  }

  return {
    list,
    locationCityId,
    recommendedCityId,
    currentCityId,
    selectionSource,
    locating,
    located,
    ready,
    current,
    recommended,
    overridden,
    init,
    applyLocation,
    selectManually,
    useRecommended
  }
})
