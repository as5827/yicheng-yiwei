import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getMe, listCollections, listHistory, recordView, toggleCollection } from '../services/user'
import type { HistoryItem, Me } from '../services/types'

/**
 * 用户态。演示版恒为游客：身份来自前端本地生成的 guest id（见 services/http.ts），
 * 收藏与浏览记录存在后端，刷新后还在。
 */
export const useUserStore = defineStore('user', () => {
  const me = ref<Me | null>(null)
  const collectionIds = ref<string[]>([])
  const history = ref<HistoryItem[]>([])
  const loading = ref(false)
  const inited = ref(false)

  const isGuest = computed(() => me.value?.isGuest ?? true)
  const collectionCount = computed(() => collectionIds.value.length)
  const historyCount = computed(() => history.value.length)

  async function refreshCollections() {
    const rows = await listCollections()
    collectionIds.value = rows.map((r) => r.id)
  }

  async function refreshHistory() {
    history.value = await listHistory()
  }

  async function init() {
    if (inited.value) return
    loading.value = true
    try {
      const [m, cols, hist] = await Promise.all([getMe(), listCollections(), listHistory()])
      me.value = m
      collectionIds.value = cols.map((r) => r.id)
      history.value = hist
      inited.value = true
    } catch {
      // 后端没起时静默失败，各页面自己有错误态
    } finally {
      loading.value = false
    }
  }

  const isCollected = (id: string) => collectionIds.value.includes(id)

  async function toggle(id: string) {
    const on = !isCollected(id)
    await toggleCollection(id, on)
    await refreshCollections()
    return on
  }

  async function view(id: string) {
    try {
      await recordView(id)
      await refreshHistory()
    } catch {
      /* 记录失败不影响阅读 */
    }
  }

  return {
    me,
    loading,
    isCollected,
    isGuest,
    collectionIds,
    collectionCount,
    history,
    historyCount,
    init,
    toggle,
    view,
    refreshCollections,
    refreshHistory
  }
})
