<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Capacitor } from '@capacitor/core'
import { useRoute } from 'vue-router'
import STabBar from './components/STabBar.vue'
import SToast from './components/SToast.vue'
import { useCityStore } from './stores/city'
import { useUserStore } from './stores/user'
import { toggleCollection, recordView } from './services/user'
import { toast } from './composables/toast'

const route = useRoute()
const showTab = computed(() => !!route.meta.tab)
// 装进 APK 后由系统状态栏负责，避免出现两条状态栏
const native = Capacitor.isNativePlatform()

const cityStore = useCityStore()
const userStore = useUserStore()

/**
 * 演示辅助：URL 带 ?_seed=1 时通过真实接口写几条收藏与浏览记录，
 * 让「我的」页面不至于全空。只用于截图，正式版本删掉。
 */
async function seedDemo() {
  const ids = ['opera-ban', 'ru-kiln', 'city-wall']
  try {
    for (const id of ids) {
      await toggleCollection(id, true)
      await recordView(id)
    }
    await userStore.refreshCollections()
    await userStore.refreshHistory()
    toast('已通过接口写入 3 条收藏与浏览记录')
  } catch {
    toast('写入演示数据失败，检查 API 是否启动')
  }
}

onMounted(async () => {
  // 城市上下文要先拿到列表（含上次选择的恢复）
  await cityStore.init()
  await userStore.init()
  if (new URLSearchParams(location.search).has('_seed')) void seedDemo()
})
</script>

<template>
  <div class="stage" :class="{ 'stage--native': native }">
    <div class="device">
      <!-- 演示用状态栏，仅用于让浏览器里看起来像一台手机；
           真机（小程序 / H5）由系统提供，实现时删掉这一层即可 -->
      <div v-if="!native" class="statusbar">
        <span>9:41</span>
        <span class="statusbar__icons">
          <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
            <rect x="0" y="7" width="3" height="4" rx="1" />
            <rect x="4.5" y="5" width="3" height="6" rx="1" />
            <rect x="9" y="2.6" width="3" height="8.4" rx="1" />
            <rect x="13.5" y="0" width="3" height="11" rx="1" opacity=".35" />
          </svg>
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
            <path d="M1.2 3.6a9 9 0 0 1 12.6 0" />
            <path d="M3.6 6.2a5.6 5.6 0 0 1 7.8 0" />
            <circle cx="7.5" cy="9.2" r="1" fill="currentColor" stroke="none" />
          </svg>
          <svg width="25" height="11" viewBox="0 0 25 11" fill="none">
            <rect x="0.6" y="0.6" width="20" height="9.8" rx="3" stroke="currentColor" stroke-opacity=".45" />
            <rect x="2.4" y="2.4" width="14" height="6.2" rx="1.8" fill="currentColor" />
            <path d="M22.4 4v3" stroke="currentColor" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </span>
      </div>

      <div class="screen scroll-y">
        <RouterView />
      </div>

      <STabBar v-if="showTab" />
      <SToast />
    </div>
  </div>
</template>

<style scoped>
.stage--native {
  background: var(--paper);
}
.stage--native .device {
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  border-radius: 0;
  box-shadow: none;
}

.stage {
  min-height: 100%;
  display: grid;
  place-items: center;
  background: #e9e2d4;
}
.device {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(390px, 100vw);
  height: min(844px, 100vh);
  height: min(844px, 100dvh);
  background: var(--paper);
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(58, 42, 26, 0.16);
}
@media (min-width: 420px) {
  .device {
    border-radius: 26px;
  }
}
.statusbar {
  flex: none;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px 0 22px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-2);
  letter-spacing: 0.02em;
}
.statusbar__icons {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--ink-2);
}
.screen {
  flex: 1;
  min-height: 0;
}
</style>
