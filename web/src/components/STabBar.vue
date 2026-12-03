<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import SIcon from './SIcon.vue'

const route = useRoute()
const router = useRouter()

const tabs = [
  { key: 'home', label: '首页', icon: 'home', to: '/home' },
  { key: 'city', label: '城市', icon: 'city', to: '/city' },
  { key: 'ask', label: '问牌牌', icon: 'ask', to: '/ask' },
  { key: 'me', label: '我的', icon: 'me', to: '/me' }
]

const cur = () => (route.meta.tab as string) ?? ''
</script>

<template>
  <nav class="tabbar">
    <button
      v-for="t in tabs"
      :key="t.key"
      class="tab"
      :class="{ on: cur() === t.key }"
      @click="router.push(t.to)"
    >
      <span class="tab__dot" />
      <SIcon :name="t.icon" :size="23" :sw="cur() === t.key ? 1.9 : 1.6" />
      <span class="tab__label">{{ t.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tabbar {
  flex: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: rgba(255, 253, 248, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
  padding-bottom: env(safe-area-inset-bottom);
}
.tab {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 9px 0 8px;
  color: var(--ink-3);
  transition: color 0.18s ease;
}
.tab__dot {
  position: absolute;
  top: 4px;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: transparent;
  transition: background 0.18s ease;
}
.tab__label {
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.tab.on {
  color: var(--clay);
}
.tab.on .tab__label {
  font-weight: 600;
}
.tab.on .tab__dot {
  background: var(--clay);
}
</style>
