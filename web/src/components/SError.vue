<script setup lang="ts">
withDefaults(defineProps<{ message?: string; code?: number; traceId?: string; action?: string }>(), {
  message: '加载失败了',
  code: 0,
  traceId: '',
  action: '重试'
})
defineEmits<{ (e: 'retry'): void }>()
</script>

<template>
  <div class="err">
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
      <circle cx="21" cy="21" r="15" />
      <path d="M21 14v9" />
      <circle cx="21" cy="28" r="1.1" fill="currentColor" stroke="none" />
    </svg>
    <p class="err__msg">{{ message }}</p>
    <p v-if="code || traceId" class="err__code">错误码 {{ code }}<span v-if="traceId"> · 追踪号 {{ traceId }}</span></p>
    <button class="err__btn" @click="$emit('retry')">{{ action }}</button>
  </div>
</template>

<style scoped>
.err {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 44px 20px;
  color: var(--ink-3);
}
.err__msg {
  font-size: 13px;
  color: var(--ink-2);
  text-align: center;
}
.err__code {
  font-size: 10.5px;
  letter-spacing: 0.02em;
}
.err__btn {
  margin-top: 4px;
  padding: 7px 18px;
  border-radius: 999px;
  background: var(--clay);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}
</style>
